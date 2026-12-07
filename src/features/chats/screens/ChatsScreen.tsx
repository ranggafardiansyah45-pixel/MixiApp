import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, ListRow } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { ChatsScreenNavigationProp } from '../../../app/navigation/types';
import { useChatStore } from '../application/chatStore';
import { ChatActionSheet } from '../components/ChatActionSheet';
import { ChatListItem } from '../components/ChatListItem';
import { StoriesRow } from '../components/StoriesRow';
import type { ChatItem } from '../types/chat';

type Filter = 'All' | 'Unread' | 'Groups';
const FILTERS: Filter[] = ['All', 'Unread', 'Groups'];

export function ChatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<ChatsScreenNavigationProp>();
  const store = useChatStore();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const archivedCount = store.chats.filter(c => c.archived).length;
  const inArchive = showArchived && archivedCount > 0;
  const selectedChat = store.chats.find(c => c.id === selectedId) ?? null;

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = store.chats.filter(chat => {
      if (chat.archived !== inArchive) {
        return false;
      }
      if (filter === 'Unread' && !(chat.unread > 0 || chat.markedUnread)) {
        return false;
      }
      if (filter === 'Groups' && !chat.isGroup) {
        return false;
      }
      if (
        q &&
        !chat.name.toLowerCase().includes(q) &&
        !chat.message.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list.filter(c => c.pinned), ...list.filter(c => !c.pinned)];
  }, [store.chats, query, filter, inArchive]);

  const openChat = useCallback(
    (chat: ChatItem) => {
      navigation.navigate('ChatDetail', {
        conversationId: chat.id,
        title: chat.name,
        isGroup: chat.isGroup,
      });
    },
    [navigation],
  );

  const openMenu = useCallback((chat: ChatItem) => {
    setSelectedId(chat.id);
  }, []);

  const header = (
    <View>
      <View style={styles.topRow}>
        <View>
          <AppText variant="caption" tone="muted" style={styles.eyebrow}>
            MX GLASS CHAT
          </AppText>
          {inArchive ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowArchived(false)}
              hitSlop={8}
              style={styles.backRow}>
              <AppText variant="title" tone="accent">
                ‹{' '}
              </AppText>
              <AppText variant="title">Archived</AppText>
            </Pressable>
          ) : (
            <AppText variant="title">Chats</AppText>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New chat"
          onPress={() => navigation.navigate('NewChat')}>
          <LiquidGlassView
            glassType="frosted"
            shape="circle"
            style={styles.addButton}>
            <AppText variant="title" tone="accent">
              +
            </AppText>
          </LiquidGlassView>
        </Pressable>
      </View>

      <LiquidGlassView glassType="regular" shape="pill" style={styles.search}>
        <AppText variant="body" tone="muted">
          🔍
        </AppText>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search conversations"
          placeholderTextColor={theme.colors.text.muted}
          autoCapitalize="none"
          style={[styles.searchInput, { color: theme.colors.text.primary }]}
        />
      </LiquidGlassView>

      <View style={styles.chips}>
        {FILTERS.map(item => {
          const active = filter === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? theme.colors.primary + '26'
                    : 'transparent',
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}>
              <AppText
                variant="caption"
                tone={active ? 'accent' : 'secondary'}
                style={active ? styles.bold : undefined}>
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {!inArchive ? (
        <View>
          <AppText variant="caption" tone="muted" style={styles.section}>
            STORIES
          </AppText>
          <StoriesRow />
        </View>
      ) : null}

      {!inArchive && archivedCount > 0 ? (
        <ListRow
          icon="🗂"
          title="Archived"
          value={String(archivedCount)}
          onPress={() => setShowArchived(true)}
        />
      ) : null}

      <AppText variant="caption" tone="muted" style={styles.section}>
        {inArchive ? 'ARCHIVED CHATS' : 'MESSAGES'}
      </AppText>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <AppText variant="body" tone="muted" style={styles.empty}>
            No conversations
          </AppText>
        }
        renderItem={({ item }) => (
          <ChatListItem chat={item} onPress={openChat} onLongPress={openMenu} />
        )}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }}
      />

      {selectedChat ? (
        <ChatActionSheet
          chat={selectedChat}
          onClose={() => setSelectedId(null)}
          onPin={store.togglePin}
          onMute={store.toggleMute}
          onArchive={store.toggleArchive}
          onUnread={store.toggleUnread}
          onDelete={store.deleteChat}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  eyebrow: { letterSpacing: 1.2, marginBottom: 2 },
  backRow: { flexDirection: 'row', alignItems: 'center' },
  addButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    marginHorizontal: 16,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, paddingVertical: 0 },
  chips: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginRight: 8,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 8,
    letterSpacing: 0.6,
  },
  empty: { textAlign: 'center', marginTop: 40 },
  bold: { fontWeight: '700' },
});
