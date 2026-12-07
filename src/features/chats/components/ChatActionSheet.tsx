import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Divider,
  ListRow,
} from '../../../design-system/components';
import { LiquidGlassView } from '../../../design-system/glass/GlassBase';
import type { ChatItem } from '../types/chat';

type Props = {
  chat: ChatItem;
  onClose: () => void;
  onPin: (id: string) => void;
  onMute: (id: string) => void;
  onArchive: (id: string) => void;
  onUnread: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ChatActionSheet({
  chat,
  onClose,
  onPin,
  onMute,
  onArchive,
  onUnread,
  onDelete,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const isUnread = chat.unread > 0 || chat.markedUnread;
  const dim =
    theme.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(30,20,40,0.38)';

  const run = (action: (id: string) => void) => () => {
    action(chat.id);
    onClose();
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete chat',
      'Delete the conversation with ' + chat.name + '?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(chat.id);
            onClose();
          },
        },
      ],
    );
  };

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close menu"
        style={[StyleSheet.absoluteFill, { backgroundColor: dim }]}
        onPress={onClose}
      />
      <View pointerEvents="box-none" style={styles.wrap}>
        <LiquidGlassView
          glassType="frosted"
          shape="panel"
          style={[styles.sheet, { marginBottom: insets.bottom + 12 }]}>
          <View style={styles.header}>
            <Avatar name={chat.name} size={40} />
            <AppText variant="heading" numberOfLines={1} style={styles.title}>
              {chat.name}
            </AppText>
          </View>
          <Divider />
          {!chat.archived ? (
            <>
              <ListRow
                icon="📌"
                title={chat.pinned ? 'Unpin' : 'Pin'}
                chevron={false}
                onPress={run(onPin)}
              />
              <Divider inset={62} />
            </>
          ) : null}
          <ListRow
            icon="🔕"
            title={chat.muted ? 'Unmute' : 'Mute'}
            chevron={false}
            onPress={run(onMute)}
          />
          <Divider inset={62} />
          <ListRow
            icon="🗂"
            title={chat.archived ? 'Unarchive' : 'Archive'}
            chevron={false}
            onPress={run(onArchive)}
          />
          <Divider inset={62} />
          <ListRow
            icon="✉"
            title={isUnread ? 'Mark as read' : 'Mark as unread'}
            chevron={false}
            onPress={run(onUnread)}
          />
          <Divider inset={62} />
          <ListRow
            icon="🗑"
            title="Delete"
            danger
            chevron={false}
            onPress={confirmDelete}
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
  sheet: { marginHorizontal: 12, paddingVertical: 4 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { marginLeft: 12, flex: 1 },
});
