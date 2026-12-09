import React from 'react';
import { Alert } from 'react-native';
import { useTheme } from '../../../providers';
import { useChatStore } from '../application/chatStore';
import type { ChatItem } from '../types/chat';
import { ChatListItem } from './ChatListItem';
import { SwipeableRow } from './SwipeableRow';
import type { SwipeAction } from './SwipeableRow';

type Props = {
  chat: ChatItem;
  onPress: (chat: ChatItem) => void;
  onLongPress: (chat: ChatItem) => void;
};

export function ChatRow({ chat, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const store = useChatStore();

  const confirmDelete = () => {
    Alert.alert(
      'Delete chat',
      'Delete the conversation with ' + chat.name + '?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => store.deleteChat(chat.id),
        },
      ],
    );
  };

  const actions: SwipeAction[] = [];
  if (!chat.archived) {
    actions.push({
      key: 'pin',
      label: chat.pinned ? 'Unpin' : 'Pin',
      color: theme.colors.secondary,
      onPress: () => store.togglePin(chat.id),
    });
  }
  actions.push({
    key: 'archive',
    label: chat.archived ? 'Unarchive' : 'Archive',
    color: '#6B7585',
    onPress: () => store.toggleArchive(chat.id),
  });
  actions.push({
    key: 'delete',
    label: 'Delete',
    color: theme.colors.status.danger,
    onPress: confirmDelete,
  });

  return (
    <SwipeableRow actions={actions}>
      <ChatListItem chat={chat} onPress={onPress} onLongPress={onLongPress} />
    </SwipeableRow>
  );
}
