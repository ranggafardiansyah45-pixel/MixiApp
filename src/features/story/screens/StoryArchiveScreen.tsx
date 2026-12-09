import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useStoryStore } from '../application/storyStore';

type Props = NativeStackScreenProps<RootStackParamList, 'StoryArchive'>;

export function StoryArchiveScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const story = useStoryStore();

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
        <AppText variant="heading">Story archive</AppText>
        <View style={styles.side} />
      </View>

      <FlatList
        data={story.archive}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
        }}
        ListHeaderComponent={
          <AppText variant="caption" tone="muted" style={styles.note}>
            Your expired stories are kept here.
          </AppText>
        }
        ListEmptyComponent={
          <AppText variant="body" tone="muted" style={styles.empty}>
            No archived stories
          </AppText>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: item.background }]}>
            <AppText variant="heading" style={styles.cardText}>
              {item.text}
            </AppText>
            <AppText variant="caption" style={styles.cardMeta}>
              {item.time} · 👁 {item.viewers.length}
            </AppText>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  side: { width: 40, alignItems: 'flex-start' },
  note: { marginBottom: 12 },
  empty: { textAlign: 'center', marginTop: 48 },
  card: { borderRadius: 20, padding: 20, marginBottom: 12 },
  cardText: { color: '#FFFFFF' },
  cardMeta: { color: 'rgba(255,255,255,0.75)', marginTop: 8 },
});
