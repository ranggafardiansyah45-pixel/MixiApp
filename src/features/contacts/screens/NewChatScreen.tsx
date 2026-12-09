import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  Input,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useChatStore } from '../../chats';
import { mockContacts } from '../data/mockContacts';
import { mockDirectory } from '../data/mockDirectory';
import type { Contact, DirectoryUser } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type FriendState = 'none' | 'pending';

const actions = [
  { key: 'group', icon: '👥', title: 'New Group' },
  { key: 'username', icon: '@', title: 'Add by Username' },
  { key: 'qr', icon: '▣', title: 'Scan QR Code' },
  { key: 'link', icon: '🔗', title: 'Invite via Link' },
];

export function NewChatScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { chats } = useChatStore();
  const [query, setQuery] = useState('');
  const [friendStates, setFriendStates] = useState<Record<string, FriendState>>(
    {},
  );

  const q = query.trim().toLowerCase().replace(/^@/, '');

  const contacts = useMemo(() => {
    const list = q
      ? mockContacts.filter(c => c.name.toLowerCase().includes(q))
      : mockContacts;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [q]);

  const people = useMemo(() => {
    if (q.length < 2) {
      return [];
    }
    const digits = q.replace(/\D/g, '');
    return mockDirectory.filter(
      u =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (digits.length >= 3 && u.phone.replace(/\D/g, '').includes(digits)),
    );
  }, [q]);

  const openChat = (contact: Contact) => {
    const existing = chats.find(chat => chat.name === contact.name);
    navigation.navigate('ChatDetail', {
      conversationId: existing ? existing.id : contact.id,
      title: contact.name,
      isGroup: false,
    });
  };

  const sendMessageRequest = (user: DirectoryUser) => {
    navigation.navigate('ChatDetail', {
      conversationId: 'req-' + user.id,
      title: user.name,
      isGroup: false,
      isRequest: true,
    });
  };

  const toggleFriend = (user: DirectoryUser) => {
    setFriendStates(prev => ({
      ...prev,
      [user.id]: prev[user.id] === 'pending' ? 'none' : 'pending',
    }));
  };

  const header = (
    <View>
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search name, @username or phone"
        autoCapitalize="none"
        containerStyle={{ marginBottom: theme.spacing.base }}
      />
      {query.trim() === '' ? (
        <LiquidGlassView
          glassType="regular"
          shape="card"
          style={{ marginBottom: theme.spacing.lg }}>
          {actions.map((action, index) => (
            <View key={action.key}>
              <Pressable accessibilityRole="button" style={styles.row}>
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: theme.colors.primary + '26' },
                  ]}>
                  <AppText variant="heading" tone="accent">
                    {action.icon}
                  </AppText>
                </View>
                <AppText variant="body" style={styles.flex}>
                  {action.title}
                </AppText>
              </Pressable>
              {index < actions.length - 1 ? <Divider inset={68} /> : null}
            </View>
          ))}
        </LiquidGlassView>
      ) : null}
      <AppText
        variant="caption"
        tone="muted"
        style={{ marginBottom: theme.spacing.sm }}>
        CONTACTS
      </AppText>
    </View>
  );

  const footer =
    people.length > 0 ? (
      <View>
        <AppText
          variant="caption"
          tone="muted"
          style={{
            marginTop: theme.spacing.lg,
            marginBottom: theme.spacing.sm,
          }}>
          OTHER PEOPLE
        </AppText>
        {people.map(user => {
          const pending = friendStates[user.id] === 'pending';
          return (
            <View key={user.id}>
              <View style={styles.row}>
                <Avatar name={user.name} size={46} />
                <View style={styles.contactText}>
                  <AppText variant="body" numberOfLines={1}>
                    {user.name}
                  </AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    @{user.username}
                  </AppText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => toggleFriend(user)}
                  style={[
                    styles.pill,
                    {
                      borderColor: pending
                        ? theme.colors.border
                        : theme.colors.primary,
                      backgroundColor: pending
                        ? 'transparent'
                        : theme.colors.primary + '26',
                    },
                  ]}>
                  <AppText
                    variant="caption"
                    tone={pending ? 'secondary' : 'accent'}
                    style={styles.bold}>
                    {pending ? 'Pending' : 'Add Friend'}
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => sendMessageRequest(user)}
                  style={[
                    styles.pill,
                    styles.pillGap,
                    { borderColor: theme.colors.border },
                  ]}>
                  <AppText variant="caption" tone="secondary" style={styles.bold}>
                    Message
                  </AppText>
                </Pressable>
              </View>
              <Divider inset={60} />
            </View>
          );
        })}
      </View>
    ) : undefined;

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top + theme.spacing.sm,
        },
      ]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.side}>
          <AppText variant="title" tone="accent">
            ‹
          </AppText>
        </Pressable>
        <AppText variant="heading">New Chat</AppText>
        <View style={styles.side} />
      </View>

      <FlatList
        data={contacts}
        keyExtractor={item => item.id}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.base,
          paddingBottom: insets.bottom + theme.spacing.xl,
        }}
        renderItem={({ item }) => (
          <View>
            <Pressable
              accessibilityRole="button"
              onPress={() => openChat(item)}
              style={styles.row}>
              <Avatar name={item.name} size={46} />
              <View style={styles.contactText}>
                <AppText variant="body">{item.name}</AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {item.status}
                </AppText>
              </View>
            </Pressable>
            <Divider inset={60} />
          </View>
        )}
        ListEmptyComponent={
          people.length === 0 ? (
            <AppText
              tone="muted"
              style={{ textAlign: 'center', marginTop: theme.spacing.xl }}>
              No results
            </AppText>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 40, alignItems: 'flex-start' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  contactText: { flex: 1, marginLeft: 14 },
  pill: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillGap: { marginLeft: 6 },
});
