import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { GlassSurface } from '../../../design-system/glass';
import { avatarColors } from '../../../design-system/tokens';
import { useTheme } from '../../../providers';
import { useNavigation } from '@react-navigation/native';
import type { ChatsScreenNavigationProp } from '../../../app/navigation/types';

type ChatFilter = 'All' | 'Unread' | 'Groups';

type ChatItem = {
  id: string;
  name: string;
  message: string;
  time: string;
  initials: string;
  unread: number;
  isGroup: boolean;
  color: string;
};

const chats: ChatItem[] = [
  {
    id: '1',
    name: 'Rangga',
    message: 'See you later bro!',
    time: '14.32',
    initials: 'R',
    unread: 2,
    isGroup: false,
    color: avatarColors[0],
  },
  {
    id: '2',
    name: 'Sarah Amelia',
    message: 'Okay, sounds good',
    time: '13.50',
    initials: 'SA',
    unread: 0,
    isGroup: false,
    color: avatarColors[1],
  },
  {
    id: '3',
    name: 'Mixi Group',
    message: "Rangga: Let's go!",
    time: '12.20',
    initials: 'MG',
    unread: 5,
    isGroup: true,
    color: avatarColors[2],
  },
  {
    id: '4',
    name: 'Dika Pratama',
    message: 'Sent a photo',
    time: '11.15',
    initials: 'DP',
    unread: 0,
    isGroup: false,
    color: avatarColors[3],
  },
  {
    id: '5',
    name: 'Nayla Putri',
    message: 'Thank you!',
    time: '09.47',
    initials: 'NP',
    unread: 0,
    isGroup: false,
    color: avatarColors[4],
  },
];

const stories = [
  { id: '1', name: 'Your Story', initials: '+', color: '#287FE8' },
  { id: '2', name: 'Rangga', initials: 'R', color: avatarColors[0] },
  { id: '3', name: 'Sarah', initials: 'S', color: avatarColors[1] },
  { id: '4', name: 'Dika', initials: 'D', color: avatarColors[3] },
  { id: '5', name: 'Nayla', initials: 'N', color: avatarColors[4] },
];

const filters: ChatFilter[] = ['All', 'Unread', 'Groups'];

export function ChatsScreen() {
  const navigation = useNavigation<ChatsScreenNavigationProp>();
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<ChatFilter>('All');

  const filterStyles = useMemo(
    () =>
      StyleSheet.create({
        selected: {
          color: theme.colors.textOnPrimary,
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.primary,
        },
        unselected: {
          color: theme.colors.text.secondary,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      }),
    [theme],
  );

  const filteredChats = useMemo(() => {
    const query = search.trim().toLowerCase();

    return chats.filter(chat => {
      const matchesSearch =
        chat.name.toLowerCase().includes(query) ||
        chat.message.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Unread' && chat.unread > 0) ||
        (activeFilter === 'Groups' && chat.isGroup);

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.text.muted }]}>
              MX GLASS CHAT
            </Text>
            <Text style={[styles.title, { color: theme.colors.text.primary }]}>
              Chats
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New chat"
            onPress={() => navigation.navigate('NewChat')}
          >
            <GlassSurface style={styles.addButton}>
            <Text style={[styles.addIcon, { color: theme.colors.iceBlue }]}>
              +
            </Text>
          </GlassSurface>
          </Pressable>
        </View>

        <GlassSurface style={styles.searchContainer}>
          <Text style={[styles.searchIcon, { color: theme.colors.text.secondary }]}>
            ⌕
          </Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search conversations..."
            placeholderTextColor={theme.colors.text.muted}
            style={[styles.searchInput, { color: theme.colors.text.primary }]}
            returnKeyType="search"
            autoCapitalize="none"
          />
        </GlassSurface>

        <View style={styles.filterRow}>
          {filters.map(filter => {
            const selected = activeFilter === filter;

            return (
              <Text
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterChip,
                  selected ? filterStyles.selected : filterStyles.unselected,
                ]}
              >
                {filter}
              </Text>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text.primary }]}>
            Stories
          </Text>
          <Text style={[styles.sectionHint, { color: theme.colors.text.muted }]}>
            Recent updates
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storyList}
        >
          {stories.map(story => (
            <View key={story.id} style={styles.storyItem}>
              <View
                style={[
                  styles.storyRing,
                  { borderColor: story.id === '1' ? theme.colors.border : theme.colors.primary },
                ]}
              >
                <View
                  style={[
                    styles.storyAvatar,
                    { backgroundColor: story.color },
                  ]}
                >
                  <Text style={styles.storyInitial}>{story.initials}</Text>
                </View>
              </View>
              <Text
                numberOfLines={1}
                style={[styles.storyName, { color: theme.colors.text.secondary }]}
              >
                {story.name}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text.primary }]}>
            Messages
          </Text>
          <Text style={[styles.sectionHint, { color: theme.colors.text.muted }]}>
            {filteredChats.length} conversations
          </Text>
        </View>

        {filteredChats.length > 0 ? (
          filteredChats.map(chat => (
            <Pressable
              key={chat.id}
              style={styles.chatRow}
              onPress={() =>
                navigation.navigate('ChatDetail', {
                  conversationId: chat.id,
                  title: chat.name,
                  isGroup: chat.isGroup,
                })
              }
            >
              <View
                style={[
                  styles.chatAvatar,
                  { backgroundColor: chat.color },
                ]}
              >
                <Text style={styles.chatInitial}>{chat.initials}</Text>
              </View>

              <View style={[styles.chatDetails, { borderBottomColor: theme.colors.divider }]}>
                <View style={styles.chatTopLine}>
                  <Text
                    numberOfLines={1}
                    style={[styles.chatName, { color: theme.colors.text.primary }]}
                  >
                    {chat.name}
                  </Text>
                  <Text
                    style={[
                      styles.chatTime,
                      {
                        color: chat.unread > 0
                          ? theme.colors.iceBlue
                          : theme.colors.text.muted,
                      },
                    ]}
                  >
                    {chat.time}
                  </Text>
                </View>

                <View style={styles.chatBottomLine}>
                  <Text
                    numberOfLines={1}
                    style={[styles.chatMessage, { color: theme.colors.text.secondary }]}
                  >
                    {chat.message}
                  </Text>

                  {chat.unread > 0 && (
                    <View
                      style={[
                        styles.unreadBadge,
                        { backgroundColor: theme.colors.primary },
                      ]}
                    >
                      <Text style={styles.unreadText}>{chat.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: theme.colors.text.primary }]}>
              No conversations found
            </Text>
            <Text style={[styles.emptyMessage, { color: theme.colors.text.muted }]}>
              Try another search or filter.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 5,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  addButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIcon: {
    fontSize: 29,
    fontWeight: '400',
    marginTop: -2,
  },
  searchContainer: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 25,
  },
  filterChip: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionHint: {
    fontSize: 11,
  },
  storyList: {
    gap: 18,
    paddingBottom: 25,
  },
  storyItem: {
    width: 58,
    alignItems: 'center',
  },
  storyRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  storyAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyInitial: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  storyName: {
    fontSize: 10,
    maxWidth: 58,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  chatAvatar: {
    width: 51,
    height: 51,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  chatInitial: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  chatDetails: {
    flex: 1,
    minWidth: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 12,
  },
  chatTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 8,
  },
  chatName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  chatTime: {
    fontSize: 10,
  },
  chatBottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chatMessage: {
    flex: 1,
    fontSize: 12,
  },
  unreadBadge: {
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
  },
  emptyMessage: {
    fontSize: 12,
  },
});
