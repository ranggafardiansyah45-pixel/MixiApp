import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useFriendship } from '../../friendships';
import { useStoryStore } from '../application/storyStore';
import { NoteSheet } from '../components/NoteSheet';
import type { StoryUser } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type RingProps = {
  name: string;
  active: boolean;
  dim?: boolean;
};

function RingAvatar({ name, active, dim = false }: RingProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.ring,
        {
          borderColor: active ? theme.colors.primary : theme.colors.border,
          opacity: dim ? 0.5 : 1,
        },
      ]}>
      <Avatar name={name} size={48} />
    </View>
  );
}

export function StoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const story = useStoryStore();
  const friendship = useFriendship();
  const [noteOpen, setNoteOpen] = useState(false);

  const users = story.others.filter(u => !friendship.isBlocked(u.id));
  const recent = users
    .filter(u => !story.muted.includes(u.id))
    .sort((a, b) => Number(story.isUnseen(b)) - Number(story.isUnseen(a)));
  const mutedUsers = users.filter(u => story.muted.includes(u.id));

  const open = (user: StoryUser) =>
    navigation.navigate('StoryViewer', { userId: user.id });

  const latestTime = (user: StoryUser) =>
    user.items[user.items.length - 1].time;

  const mineCount = story.mine.length;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 24,
        }}>
        <View style={styles.topRow}>
          <AppText variant="title">Story</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create story"
            onPress={() => navigation.navigate('CreateStory')}>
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

        <LiquidGlassView glassType="regular" shape="card" style={styles.card}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              mineCount > 0
                ? navigation.navigate('StoryViewer', { userId: 'me' })
                : navigation.navigate('CreateStory')
            }
            style={styles.row}>
            <RingAvatar name="My Story" active={mineCount > 0} />
            <View style={styles.text}>
              <AppText variant="body">My Story</AppText>
              <AppText variant="caption" tone="muted">
                {mineCount > 0
                  ? mineCount + (mineCount === 1 ? ' update' : ' updates')
                  : 'Tap to add a story'}
              </AppText>
            </View>
          </Pressable>
          <Divider inset={76} />
          <ListRow
            icon="📝"
            title="My note"
            value={story.myNote ? story.myNote : 'Share a short note'}
            onPress={() => setNoteOpen(true)}
          />
        </LiquidGlassView>

        <AppText variant="caption" tone="muted" style={styles.section}>
          RECENT UPDATES
        </AppText>
        {recent.length === 0 ? (
          <AppText variant="body" tone="muted" style={styles.empty}>
            No recent updates
          </AppText>
        ) : (
          recent.map(user => (
            <View key={user.id}>
              <Pressable
                accessibilityRole="button"
                onPress={() => open(user)}
                style={styles.row}>
                <RingAvatar name={user.name} active={story.isUnseen(user)} />
                <View style={styles.text}>
                  <AppText variant="body">{user.name}</AppText>
                  <AppText variant="caption" tone="muted">
                    {latestTime(user)}
                  </AppText>
                </View>
              </Pressable>
              <Divider inset={76} />
            </View>
          ))
        )}

        <AppText variant="caption" tone="muted" style={styles.section}>
          NOTES
        </AppText>
        {story.notes.map(note => (
          <View key={note.id}>
            <View style={styles.row}>
              <Avatar name={note.name} size={40} />
              <View style={styles.text}>
                <AppText variant="body">{note.name}</AppText>
                <AppText variant="caption" tone="secondary">
                  {note.text}
                </AppText>
              </View>
            </View>
            <Divider inset={68} />
          </View>
        ))}

        {mutedUsers.length > 0 ? (
          <View>
            <AppText variant="caption" tone="muted" style={styles.section}>
              MUTED
            </AppText>
            {mutedUsers.map(user => (
              <View key={user.id}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => open(user)}
                  style={styles.row}>
                  <RingAvatar name={user.name} active={false} dim />
                  <View style={styles.text}>
                    <AppText variant="body" tone="secondary">
                      {user.name}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      Muted
                    </AppText>
                  </View>
                </Pressable>
                <Divider inset={76} />
              </View>
            ))}
          </View>
        ) : null}

        <LiquidGlassView glassType="regular" shape="card" style={styles.archive}>
          <ListRow
            icon="🗂"
            title="Story archive"
            value={String(story.archive.length)}
            onPress={() => navigation.navigate('StoryArchive')}
          />
        </LiquidGlassView>
      </ScrollView>

      {noteOpen ? <NoteSheet onClose={() => setNoteOpen(false)} /> : null}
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
  addButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { marginHorizontal: 16 },
  archive: { marginHorizontal: 16, marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  ring: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, marginLeft: 14 },
  section: {
    marginHorizontal: 16,
    marginTop: 22,
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  empty: { textAlign: 'center', marginTop: 16 },
});
