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
import { mockContacts } from '../data/mockContacts';
import type { Contact } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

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
  const [query, setQuery] = useState('');

  const contacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? mockContacts.filter(c => c.name.toLowerCase().includes(q))
      : mockContacts;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [query]);

  const openChat = (contact: Contact) => {
    navigation.navigate('ChatDetail', {
      conversationId: contact.id,
      title: contact.name,
      isGroup: false,
    });
  };

  const header = (
    <View>
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search name or username"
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
          <AppText
            tone="muted"
            style={{ textAlign: 'center', marginTop: theme.spacing.xl }}>
            No contacts found
          </AppText>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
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
});
