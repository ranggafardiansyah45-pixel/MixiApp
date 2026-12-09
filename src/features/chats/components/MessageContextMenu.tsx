import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { MessageBubble, BubbleLayout } from './MessageBubble';
import type { Message } from '../types/message';

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const ITEM_HEIGHT = 48;

type Props = {
  message: Message;
  layout: BubbleLayout;
  replyTarget?: Message;
  peerName: string;
  onClose: () => void;
  onReact: (message: Message, emoji: string) => void;
  onReply: (message: Message) => void;
  onForward: (message: Message) => void;
  onPin: (message: Message) => void;
  onEdit: (message: Message) => void;
  onSelect: (message: Message) => void;
  onDelete: (message: Message) => void;
};

type Action = {
  key: string;
  icon: string;
  label: string;
  danger?: boolean;
  run: () => void;
};

export function MessageContextMenu({
  message,
  layout,
  replyTarget,
  peerName,
  onClose,
  onReact,
  onReply,
  onForward,
  onPin,
  onEdit,
  onSelect,
  onDelete,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const mine = message.isMine;
  const deleted = message.deleted === true;
  const failed = message.status === 'failed';

  const actions: Action[] = [];
  if (!deleted) {
    actions.push({
      key: 'reply',
      icon: '↩',
      label: 'Reply',
      run: () => onReply(message),
    });
    actions.push({
      key: 'forward',
      icon: '↪',
      label: 'Forward',
      run: () => onForward(message),
    });
    actions.push({
      key: 'pin',
      icon: '📌',
      label: message.pinned ? 'Unpin' : 'Pin',
      run: () => onPin(message),
    });
  }
  if (mine && !deleted && !failed) {
    actions.push({
      key: 'edit',
      icon: '✎',
      label: 'Edit',
      run: () => onEdit(message),
    });
  }
  actions.push({
    key: 'select',
    icon: '☑',
    label: 'Select',
    run: () => onSelect(message),
  });
  actions.push({
    key: 'delete',
    icon: '🗑',
    label: 'Delete',
    danger: true,
    run: () => onDelete(message),
  });

  const menuHeight = actions.length * ITEM_HEIGHT + 8;
  const menuTop = Math.max(
    insets.top + 8,
    Math.min(
      layout.y + layout.height + 12,
      screenHeight - menuHeight - insets.bottom - 12,
    ),
  );
  const barTop = Math.max(insets.top + 8, layout.y - 64);
  const side = mine ? { right: 16 } : { left: 16 };
  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

  const finish = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close menu"
        style={[StyleSheet.absoluteFill, { backgroundColor: dim }]}
        onPress={onClose}
      />
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {!deleted ? (
          <LiquidGlassView
            glassType="frosted"
            shape="pill"
            style={[styles.bar, { top: barTop }, side]}>
            {EMOJIS.map(emoji => (
              <Pressable
                key={emoji}
                onPress={finish(() => onReact(message, emoji))}
                style={styles.emoji}>
                <AppText variant="heading">{emoji}</AppText>
              </Pressable>
            ))}
          </LiquidGlassView>
        ) : null}

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: layout.y,
            left: layout.x,
            width: layout.width,
          }}>
          <MessageBubble
            preview
            message={message}
            replyTarget={replyTarget}
            peerName={peerName}
          />
        </View>

        <LiquidGlassView
          glassType="frosted"
          shape="panel"
          style={[styles.menu, { top: menuTop }, side]}>
          {actions.map((action, index) => (
            <View key={action.key}>
              <Pressable
                accessibilityRole="button"
                onPress={finish(action.run)}
                style={styles.item}>
                <AppText
                  variant="body"
                  style={{
                    color: action.danger
                      ? theme.colors.status.danger
                      : theme.colors.text.primary,
                  }}>
                  {action.label}
                </AppText>
                <AppText
                  variant="body"
                  style={{
                    color: action.danger
                      ? theme.colors.status.danger
                      : theme.colors.text.secondary,
                  }}>
                  {action.icon}
                </AppText>
              </Pressable>
              {index < actions.length - 1 ? <Divider /> : null}
            </View>
          ))}
        </LiquidGlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  emoji: { paddingHorizontal: 8, paddingVertical: 6 },
  menu: {
    position: 'absolute',
    width: 220,
    paddingVertical: 4,
  },
  item: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
});
