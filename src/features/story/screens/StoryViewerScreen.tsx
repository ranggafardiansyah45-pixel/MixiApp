import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar } from '../../../design-system/components';
import type { RootStackParamList } from '../../../app/navigation/types';
import { useChatStore } from '../../chats';
import { ReportSheet, useFriendship } from '../../friendships';
import { useStoryStore } from '../application/storyStore';
import { StoryOptionsSheet } from '../components/StoryOptionsSheet';
import { ViewersSheet } from '../components/ViewersSheet';
import type { StoryItem } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'StoryViewer'>;

const DURATION = 5000;
const REACTIONS = ['❤️', '😂', '😮', '😢', '👍', '🙏'];
const WHITE = '#FFFFFF';

function nowTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(d.getHours()) + '.' + pad(d.getMinutes());
}

export function StoryViewerScreen({ navigation, route }: Props) {
  const { userId } = route.params;
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const story = useStoryStore();
  const chat = useChatStore();
  const friendship = useFriendship();

  const isMine = userId === 'me';
  const other = story.others.find(u => u.id === userId);
  const name = isMine ? 'My Story' : other ? other.name : 'Story';
  const items: StoryItem[] = isMine ? story.mine : other ? other.items : [];
  const muted = story.muted.includes(userId);
  const person = {
    id: userId,
    name,
    username: name.toLowerCase().replace(/\s+/g, ''),
  };

  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const [holding, setHolding] = useState(false);
  const [focused, setFocused] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showViewers, setShowViewers] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reply, setReply] = useState('');
  const [reaction, setReaction] = useState<string | null>(null);

  const progress = useRef(new Animated.Value(0)).current;
  const valueRef = useRef(0);
  const indexRef = useRef(0);
  const lengthRef = useRef(items.length);
  lengthRef.current = items.length;

  const paused = holding || focused || showOptions || showViewers || showReport;
  const current: StoryItem | undefined = items[index];

  useEffect(() => {
    const id = progress.addListener(({ value }) => {
      valueRef.current = value;
    });
    return () => progress.removeListener(id);
  }, [progress]);

  const goTo = (next: number) => {
    progress.setValue(0);
    valueRef.current = 0;
    indexRef.current = next;
    setIndex(next);
    setTick(t => t + 1);
  };

  const advance = () => {
    if (indexRef.current + 1 >= lengthRef.current) {
      navigation.goBack();
      return;
    }
    goTo(indexRef.current + 1);
  };

  const previous = () => {
    goTo(indexRef.current > 0 ? indexRef.current - 1 : 0);
  };

  useEffect(() => {
    if (!current || paused) {
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: DURATION * (1 - valueRef.current),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        advance();
      }
    });
    return () => progress.stopAnimation();
  }, [index, paused, tick, current?.id]);

  useEffect(() => {
    if (!isMine && current) {
      story.markViewed(current.id);
    }
  }, [current?.id]);

  useEffect(() => {
    if (items.length === 0) {
      navigation.goBack();
    }
  }, [items.length]);

  const sendReply = () => {
    const text = reply.trim();
    if (!text) {
      return;
    }
    const existing = chat.chats.find(c => c.name === name);
    chat.recordMessage(
      { id: existing ? existing.id : 'sr-' + userId, name, isGroup: false },
      '↩ Story: ' + text,
      nowTime(),
    );
    setReply('');
    Alert.alert('Reply sent', 'Your reply was sent to ' + name + '.');
  };

  const confirmDelete = () => {
    if (!current) {
      return;
    }
    Alert.alert('Delete story', 'This story will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const wasLast = lengthRef.current <= 1;
          story.deleteStory(current.id);
          if (!wasLast) {
            goTo(Math.max(0, Math.min(indexRef.current, lengthRef.current - 2)));
          }
        },
      },
    ]);
  };

  const confirmBlock = () => {
    Alert.alert('Block ' + name, 'They will no longer see your stories.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Block',
        style: 'destructive',
        onPress: () => {
          friendship.blockUser(person);
          navigation.goBack();
        },
      },
    ]);
  };

  const bg = current ? current.background : theme.colors.background;
  const widthStyle = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: bg }]}>
      <View style={styles.flex}>
        <View style={StyleSheet.absoluteFill}>
          <Pressable
            style={styles.zoneLeft}
            onPress={previous}
            onLongPress={() => setHolding(true)}
            onPressOut={() => setHolding(false)}
            delayLongPress={200}
          />
          <Pressable
            style={styles.zoneRight}
            onPress={advance}
            onLongPress={() => setHolding(true)}
            onPressOut={() => setHolding(false)}
            delayLongPress={200}
          />
        </View>

        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.center]}>
          <AppText variant="title" style={styles.storyText}>
            {current ? current.text : ''}
          </AppText>
        </View>

        <View style={[styles.bars, { top: insets.top + 8 }]}>
          {items.map((item, i) => (
            <View key={item.id} style={styles.track}>
              {i < index ? (
                <View style={styles.fillFull} />
              ) : i === index ? (
                <Animated.View style={[styles.fill, { width: widthStyle }]} />
              ) : null}
            </View>
          ))}
        </View>

        <View style={[styles.header, { top: insets.top + 22 }]}>
          <Avatar name={name} size={36} />
          <View style={styles.headerText}>
            <AppText variant="body" style={styles.white}>
              {name}
            </AppText>
            <AppText variant="caption" style={styles.whiteSoft}>
              {current ? current.time : ''}
            </AppText>
          </View>
          {!isMine ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More"
              onPress={() => setShowOptions(true)}
              hitSlop={12}
              style={styles.headerBtn}>
              <AppText variant="heading" style={styles.white}>
                ⋯
              </AppText>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => navigation.goBack()}
            hitSlop={12}
            style={styles.headerBtn}>
            <AppText variant="heading" style={styles.white}>
              ✕
            </AppText>
          </Pressable>
        </View>

        <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
          {isMine ? (
            <View style={styles.mineRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowViewers(true)}
                style={styles.pill}>
                <AppText variant="body" style={styles.white}>
                  👁 {current ? current.viewers.length : 0}
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={confirmDelete}
                style={styles.pill}>
                <AppText variant="body" style={styles.white}>
                  🗑 Delete
                </AppText>
              </Pressable>
            </View>
          ) : (
            <View>
              {reaction ? (
                <AppText variant="caption" style={styles.reacted}>
                  You reacted {reaction}
                </AppText>
              ) : null}
              <View style={styles.reactions}>
                {REACTIONS.map(emoji => (
                  <Pressable
                    key={emoji}
                    accessibilityRole="button"
                    onPress={() => setReaction(emoji)}
                    style={styles.emoji}>
                    <AppText variant="heading">{emoji}</AppText>
                  </Pressable>
                ))}
              </View>
              <View style={styles.replyRow}>
                <TextInput
                  value={reply}
                  onChangeText={setReply}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder={'Reply to ' + name}
                  placeholderTextColor="rgba(255,255,255,0.7)"
                  style={styles.replyInput}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Send reply"
                  disabled={reply.trim().length === 0}
                  onPress={sendReply}
                  style={[
                    styles.send,
                    { opacity: reply.trim().length === 0 ? 0.45 : 1 },
                  ]}>
                  <AppText variant="heading" style={styles.white}>
                    ➤
                  </AppText>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>

      {showViewers && current ? (
        <ViewersSheet
          viewers={current.viewers}
          onClose={() => setShowViewers(false)}
        />
      ) : null}

      {showOptions ? (
        <StoryOptionsSheet
          name={name}
          muted={muted}
          onClose={() => setShowOptions(false)}
          onMute={() => {
            story.toggleMute(userId);
            navigation.goBack();
          }}
          onReport={() => setShowReport(true)}
          onBlock={confirmBlock}
        />
      ) : null}

      {showReport ? (
        <ReportSheet
          person={person}
          onClose={() => setShowReport(false)}
          onReport={reason => {
            friendship.reportUser(person, reason);
            setShowReport(false);
            Alert.alert('Report sent', 'Thank you. We will review this report.');
          }}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  white: { color: WHITE },
  whiteSoft: { color: 'rgba(255,255,255,0.75)' },
  zoneLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '30%',
  },
  zoneRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: '70%',
  },
  center: { alignItems: 'center', justifyContent: 'center', padding: 32 },
  storyText: { color: WHITE, textAlign: 'center', fontSize: 28 },
  bars: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
  },
  track: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    marginHorizontal: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: WHITE },
  fillFull: { height: '100%', width: '100%', backgroundColor: WHITE },
  header: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: { flex: 1, marginLeft: 10 },
  headerBtn: { marginLeft: 16 },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
  },
  mineRow: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  reacted: {
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 6,
  },
  reactions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  emoji: { padding: 6 },
  replyRow: { flexDirection: 'row', alignItems: 'center' },
  replyInput: {
    flex: 1,
    height: 44,
    borderRadius: 9999,
    paddingHorizontal: 16,
    color: WHITE,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  send: {
    width: 44,
    height: 44,
    marginLeft: 8,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
