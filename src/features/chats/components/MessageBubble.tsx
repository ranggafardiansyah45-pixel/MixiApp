import React, { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers';
import { AppText } from '../../../design-system/components';
import type { Message, MessageStatus } from '../types/message';

export type BubbleLayout = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Props = {
  message: Message;
  replyTarget?: Message;
  peerName: string;
  selected?: boolean;
  preview?: boolean;
  onPress?: (message: Message) => void;
  onLongPress?: (message: Message, layout: BubbleLayout) => void;
};

const TICKS: Record<MessageStatus, string> = {
  sending: '○',
  sent: '✓',
  delivered: '✓✓',
  read: '✓✓',
};

export function MessageBubble({
  message,
  replyTarget,
  peerName,
  selected = false,
  preview = false,
  onPress,
  onLongPress,
}: Props) {
  const theme = useTheme();
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const mine = message.isMine;
  const deleted = message.deleted === true;

  const bubbleBg = deleted
    ? 'transparent'
    : mine
    ? theme.colors.bubble.mine
    : theme.colors.bubble.theirs;
  const metaColor =
    mine && !deleted
      ? theme.colors.message.outgoingTime
      : theme.colors.text.muted;
  const tickColor = message.status === 'read' ? theme.colors.primary : metaColor;

  const handleLongPress = () => {
    ref.current?.measureInWindow((x, y, width, height) => {
      onLongPress?.(message, { x, y, width, height });
    });
  };

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[
        styles.row,
        { justifyContent: mine ? 'flex-end' : 'flex-start' },
        selected ? { backgroundColor: theme.colors.primary + '22' } : null,
      ]}>
      <View
        style={[
          styles.column,
          { alignItems: mine ? 'flex-end' : 'flex-start' },
        ]}>
        <Pressable
          disabled={preview}
          onPress={() => onPress?.(message)}
          onLongPress={handleLongPress}
          delayLongPress={280}
          style={[
            styles.bubble,
            {
              backgroundColor: bubbleBg,
              borderColor: theme.colors.border,
              borderWidth: 1,
            },
            mine ? styles.mineCorner : styles.theirCorner,
          ]}>
          {replyTarget && !deleted ? (
            <View
              style={[
                styles.quote,
                {
                  borderLeftColor: theme.colors.primary,
                  backgroundColor: theme.colors.primary + '1F',
                },
              ]}>
              <AppText
                variant="caption"
                tone="accent"
                numberOfLines={1}
                style={styles.bold}>
                {replyTarget.isMine ? 'You' : peerName}
              </AppText>
              <AppText
                variant="caption"
                tone="secondary"
                numberOfLines={1}>
                {replyTarget.deleted ? 'Deleted message' : replyTarget.text}
              </AppText>
            </View>
          ) : null}

          <AppText
            variant="body"
            tone={deleted ? 'muted' : 'primary'}
            style={[
              deleted ? styles.italic : null,
              deleted
                ? null
                : {
                    color: mine
                      ? theme.colors.bubble.mineText
                      : theme.colors.bubble.theirsText,
                  },
            ]}>
            {deleted ? 'This message was deleted' : message.text}
          </AppText>

          <View style={styles.meta}>
            {message.edited && !deleted ? (
              <AppText
                variant="caption"
                style={[styles.metaText, { color: metaColor }]}>
                edited
              </AppText>
            ) : null}
            <AppText
              variant="caption"
              style={[styles.metaText, { color: metaColor }]}>
              {message.time}
            </AppText>
            {mine && !deleted && message.status ? (
              <AppText
                variant="caption"
                style={[styles.metaText, { color: tickColor }]}>
                {TICKS[message.status]}
              </AppText>
            ) : null}
          </View>
        </Pressable>

        {message.reactions && message.reactions.length > 0 && !deleted ? (
          <View
            style={[
              styles.reactions,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}>
            <AppText variant="caption">{message.reactions.join(' ')}</AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 3,
  },
  column: { maxWidth: '80%' },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  mineCorner: { borderBottomRightRadius: 6 },
  theirCorner: { borderBottomLeftRadius: 6 },
  quote: {
    borderLeftWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 6,
  },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  meta: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    marginTop: 3,
  },
  metaText: { fontSize: 11, marginLeft: 6 },
  reactions: {
    marginTop: -6,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
});
