import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../providers';
import {
  AppText,
  Avatar,
  Badge,
  Divider,
} from '../../../design-system/components';
import type { ChatItem } from '../types/chat';

type Props = {
  chat: ChatItem;
  onPress: (chat: ChatItem) => void;
  onLongPress: (chat: ChatItem) => void;
};

function ChatListItemBase({ chat, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const isUnread = chat.unread > 0 || chat.markedUnread;

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(chat)}
        onLongPress={() => onLongPress(chat)}
        delayLongPress={300}
        style={({ pressed }) => [
          styles.row,
          pressed ? { backgroundColor: theme.colors.glass } : null,
        ]}>
        <Avatar name={chat.name} size={52} />

        <View style={styles.body}>
          <View style={styles.line}>
            <View style={styles.nameWrap}>
              <AppText
                variant="body"
                numberOfLines={1}
                style={isUnread ? styles.bold : undefined}>
                {chat.name}
              </AppText>
              {chat.pinned ? (
                <AppText variant="caption" tone="muted" style={styles.icon}>
                  📌
                </AppText>
              ) : null}
              {chat.muted ? (
                <AppText variant="caption" tone="muted" style={styles.icon}>
                  🔕
                </AppText>
              ) : null}
            </View>
            <AppText variant="caption" tone={isUnread ? 'accent' : 'muted'}>
              {chat.time}
            </AppText>
          </View>

          <View style={styles.line}>
            <AppText
              variant="body"
              tone="secondary"
              numberOfLines={1}
              style={styles.preview}>
              {chat.draft ? (
                <AppText variant="body" tone="accent">
                  Draft:{' '}
                </AppText>
              ) : null}
              {chat.draft ? chat.draft : chat.message}
            </AppText>
            {chat.unread > 0 ? (
              <Badge count={chat.unread} tone={chat.muted ? 'muted' : 'primary'} />
            ) : chat.markedUnread ? (
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: chat.muted
                      ? theme.colors.text.muted
                      : theme.colors.primary,
                  },
                ]}
              />
            ) : null}
          </View>
        </View>
      </Pressable>
      <Divider inset={80} />
    </View>
  );
}

export const ChatListItem = React.memo(ChatListItemBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  body: { flex: 1, marginLeft: 14 },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  nameWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  icon: { marginLeft: 6 },
  preview: { flex: 1, marginRight: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  bold: { fontWeight: '700' },
});
