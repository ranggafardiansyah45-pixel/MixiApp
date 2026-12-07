import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers';
import { AppText, Avatar } from '../../../design-system/components';

const stories = [
  { id: 'me', name: 'Your Story', add: true },
  { id: '1', name: 'Rangga', add: false },
  { id: '2', name: 'Sarah', add: false },
  { id: '3', name: 'Dika', add: false },
  { id: '4', name: 'Nayla', add: false },
];

export function StoriesRow() {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}>
      {stories.map(story => (
        <View key={story.id} style={styles.item}>
          <View
            style={[
              styles.ring,
              {
                borderColor: story.add
                  ? theme.colors.border
                  : theme.colors.primary,
              },
            ]}>
            {story.add ? (
              <View
                style={[
                  styles.add,
                  { backgroundColor: theme.colors.primary + '26' },
                ]}>
                <AppText variant="heading" tone="accent">
                  +
                </AppText>
              </View>
            ) : (
              <Avatar name={story.name} size={52} />
            )}
          </View>
          <AppText
            variant="caption"
            tone="secondary"
            numberOfLines={1}
            style={styles.name}>
            {story.name}
          </AppText>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12 },
  item: { width: 72, alignItems: 'center', marginHorizontal: 4 },
  ring: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { marginTop: 6, maxWidth: 68 },
});
