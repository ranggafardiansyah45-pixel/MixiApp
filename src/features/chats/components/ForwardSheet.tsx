import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import { AppText, Avatar, Divider } from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import { useChatStore } from '../application/chatStore';
import type { ChatItem } from '../types/chat';
import type { Message } from '../types/message';

type Props = {
  message: Message;
  onClose: () => void;
  onForward: (chat: ChatItem) => void;
};

export function ForwardSheet({ message, onClose, onForward }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { chats } = useChatStore();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const targets = chats.filter(chat => !chat.archived);
  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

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
      <View pointerEvents="box-none" style={styles.wrap}>
        <LiquidGlassView
          glassType="frosted"
          shape="panel"
          style={[
            styles.sheet,
            { maxHeight: height * 0.6, marginBottom: insets.bottom + 12 },
          ]}>
          <View style={styles.header}>
            <View style={styles.flex}>
              <AppText variant="heading">Forward to</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {message.text}
              </AppText>
            </View>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
              <AppText variant="heading" tone="muted">
                ✕
              </AppText>
            </Pressable>
          </View>
          <Divider />
          <FlatList
            data={targets}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onForward(item)}
                  style={styles.row}>
                  <Avatar name={item.name} size={42} />
                  <AppText variant="body" style={styles.name} numberOfLines={1}>
                    {item.name}
                  </AppText>
                </Pressable>
                <Divider inset={72} />
              </View>
            )}
          />
        </LiquidGlassView>
      </View>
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
  sheet: { marginHorizontal: 12 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  name: { marginLeft: 14, flex: 1 },
});
