import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useChatStore } from '../../chats';
import { useFriendship } from '../application/friendshipStore';
import type { Person } from '../types';

type Tab = 'friends' | 'blocked';

export function FriendsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const friendship = useFriendship();
  const { chats } = useChatStore();
  const [tab, setTab] = useState<Tab>('friends');

  const openChat = (person: Person) => {
    const existing = chats.find(c => c.name === person.name);
    navigation.navigate('ChatDetail', {
      conversationId: existing ? existing.id : 'f-' + person.id,
      title: person.name,
      isGroup: false,
    });
  };

  const confirmRemove = (person: Person) => {
    Alert.alert(
      'Remove friend',
      'Remove ' +
        person.name +
        ' from your friends? Chat history is kept. New messages will need a message request.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => friendship.removeFriend(person.id),
        },
      ],
    );
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'friends', label: 'Friends', count: friendship.friends.length },
    { key: 'blocked', label: 'Blocked', count: friendship.blocked.length },
  ];

  const list = tab === 'friends' ? friendship.friends : friendship.blocked;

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
        <AppText variant="heading">Friends</AppText>
        <View style={styles.side} />
      </View>

      <LiquidGlassView glassType="regular" shape="pill" style={styles.segment}>
        {tabs.map(item => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item.key)}
              style={[
                styles.segmentItem,
                {
                  backgroundColor: active
                    ? theme.colors.primary + '26'
                    : 'transparent',
                },
              ]}>
              <AppText
                variant="caption"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {item.label} · {item.count}
              </AppText>
            </Pressable>
          );
        })}
      </LiquidGlassView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        }}>
        {list.length === 0 ? (
          <AppText variant="body" tone="muted" style={styles.empty}>
            {tab === 'friends' ? 'No friends yet' : 'No blocked users'}
          </AppText>
        ) : (
          list.map(person => (
            <View key={person.id}>
              <View style={styles.row}>
                <Avatar name={person.name} size={48} />
                <View style={styles.text}>
                  <AppText variant="body" numberOfLines={1}>
                    {person.name}
                  </AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    @{person.username}
                  </AppText>
                </View>
                {tab === 'friends' ? (
                  <View style={styles.buttons}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openChat(person)}
                      style={[
                        styles.pill,
                        {
                          borderColor: theme.colors.primary,
                          backgroundColor: theme.colors.primary + '26',
                        },
                      ]}>
                      <AppText variant="caption" tone="accent" style={styles.bold}>
                        Message
                      </AppText>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => confirmRemove(person)}
                      style={[
                        styles.pill,
                        styles.gap,
                        { borderColor: theme.colors.border },
                      ]}>
                      <AppText
                        variant="caption"
                        tone="secondary"
                        style={styles.bold}>
                        Remove
                      </AppText>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => friendship.unblockUser(person.id)}
                    style={[styles.pill, { borderColor: theme.colors.border }]}>
                    <AppText variant="caption" tone="secondary" style={styles.bold}>
                      Unblock
                    </AppText>
                  </Pressable>
                )}
              </View>
              <Divider inset={62} />
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bold: { fontWeight: '700' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 40, alignItems: 'flex-start' },
  segment: {
    flexDirection: 'row',
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  segmentItem: {
    flex: 1,
    height: 38,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  text: { flex: 1, marginLeft: 12, marginRight: 8 },
  buttons: { flexDirection: 'row' },
  gap: { marginLeft: 6 },
  pill: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  empty: { textAlign: 'center', marginTop: 48 },
});
