import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../design-system/components';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useStoryStore } from '../application/storyStore';
import { STORY_BACKGROUNDS } from '../data/mockStories';
import type { StoryAudience } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateStory'>;

const MAX = 180;
const WHITE = '#FFFFFF';

const AUDIENCES: { key: StoryAudience; label: string }[] = [
  { key: 'everyone', label: 'Everyone' },
  { key: 'contacts', label: 'My contacts' },
  { key: 'except', label: 'Contacts except…' },
  { key: 'only', label: 'Only share with…' },
];

export function CreateStoryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const story = useStoryStore();
  const [text, setText] = useState('');
  const [background, setBackground] = useState(STORY_BACKGROUNDS[0]);

  const canPost = text.trim().length > 0;

  const post = () => {
    if (!canPost) {
      return;
    }
    story.addStory(text.trim(), background);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: background }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => navigation.goBack()}
          hitSlop={12}>
          <AppText variant="heading" style={styles.white}>
            ✕
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post story"
          disabled={!canPost}
          onPress={post}
          style={[styles.post, { opacity: canPost ? 1 : 0.45 }]}>
          <AppText variant="body" style={styles.postText}>
            Post
          </AppText>
        </Pressable>
      </View>

      <View style={styles.center}>
        <TextInput
          value={text}
          onChangeText={value => setText(value.slice(0, MAX))}
          placeholder="Type a story"
          placeholderTextColor="rgba(255,255,255,0.6)"
          multiline
          maxLength={MAX}
          autoFocus
          textAlign="center"
          style={styles.input}
        />
        <AppText variant="caption" style={styles.count}>
          {text.length}/{MAX}
        </AppText>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.colors}>
          {STORY_BACKGROUNDS.map(color => (
            <Pressable
              key={color}
              accessibilityRole="button"
              onPress={() => setBackground(color)}
              style={[
                styles.dot,
                {
                  backgroundColor: color,
                  borderColor: color === background ? WHITE : 'rgba(255,255,255,0.35)',
                  borderWidth: color === background ? 3 : 1,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.audience}>
          {AUDIENCES.map(item => {
            const active = story.audience === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => story.setAudience(item.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? 'rgba(255,255,255,0.3)'
                      : 'rgba(255,255,255,0.12)',
                  },
                ]}>
                <AppText variant="caption" style={styles.white}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {story.audience === 'except' || story.audience === 'only' ? (
          <AppText variant="caption" style={styles.hint}>
            Choosing people comes together with the backend.
          </AppText>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  white: { color: WHITE },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  post: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 9999,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  postText: { color: WHITE, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  input: {
    color: WHITE,
    fontSize: 28,
    fontWeight: '700',
    maxHeight: 280,
  },
  count: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: 8,
  },
  bottom: { paddingHorizontal: 16 },
  colors: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dot: { width: 36, height: 36, borderRadius: 18 },
  audience: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  hint: { color: 'rgba(255,255,255,0.75)', marginTop: 2 },
});
