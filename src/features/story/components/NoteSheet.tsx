import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { GlassButton } from '../../../design-system/glass/GlassButton';
import { useStoryStore } from '../application/storyStore';

const EMOJIS = ['😊', '🎧', '📚', '💼', '🌙', '🔥'];
const MAX = 60;

const AUDIENCE_LABEL = {
  everyone: 'Everyone',
  contacts: 'My contacts',
  except: 'Contacts except…',
  only: 'Only share with…',
};

type Props = {
  onClose: () => void;
};

export function NoteSheet({ onClose }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const story = useStoryStore();
  const [text, setText] = useState(story.myNote);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

  const save = () => {
    story.setMyNote(text.trim());
    onClose();
  };

  const remove = () => {
    story.setMyNote('');
    onClose();
  };

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close"
        style={[StyleSheet.absoluteFill, { backgroundColor: dim }]}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={styles.wrap}>
        <LiquidGlassView
          glassType="frosted"
          shape="panel"
          style={[styles.sheet, { marginBottom: insets.bottom + 12 }]}>
          <AppText variant="heading">My note</AppText>
          <AppText variant="caption" tone="muted" style={styles.audience}>
            Visible to: {AUDIENCE_LABEL[story.audience]}
          </AppText>
          <TextInput
            value={text}
            onChangeText={value => setText(value.slice(0, MAX))}
            placeholder="Share a short note"
            placeholderTextColor={theme.colors.text.muted}
            maxLength={MAX}
            autoFocus
            style={[
              styles.input,
              {
                color: theme.colors.text.primary,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surfaceElevated,
              },
            ]}
          />
          <View style={styles.emojiRow}>
            {EMOJIS.map(emoji => (
              <Pressable
                key={emoji}
                accessibilityRole="button"
                onPress={() => setText(prev => (prev + emoji).slice(0, MAX))}
                style={styles.emoji}>
                <AppText variant="heading">{emoji}</AppText>
              </Pressable>
            ))}
            <AppText variant="caption" tone="muted" style={styles.count}>
              {text.length}/{MAX}
            </AppText>
          </View>
          <GlassButton title="Save" onPress={save} style={styles.save} />
          {story.myNote ? (
            <Pressable
              accessibilityRole="button"
              onPress={remove}
              hitSlop={8}
              style={styles.remove}>
              <AppText
                variant="body"
                style={{ color: theme.colors.status.danger }}>
                Delete note
              </AppText>
            </Pressable>
          ) : null}
        </LiquidGlassView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  sheet: { marginHorizontal: 12, padding: 16 },
  audience: { marginTop: 2, marginBottom: 12 },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  emojiRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  emoji: { paddingHorizontal: 8, paddingVertical: 4 },
  count: { marginLeft: 'auto' },
  save: { marginTop: 14 },
  remove: { alignItems: 'center', marginTop: 14 },
});
