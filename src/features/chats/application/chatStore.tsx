import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import type { ChatItem } from '../types/chat';
import { mockChats } from '../data/mockChats';

type Action =
  | { type: 'togglePin'; id: string }
  | { type: 'toggleMute'; id: string }
  | { type: 'toggleArchive'; id: string }
  | { type: 'toggleUnread'; id: string }
  | { type: 'markRead'; id: string }
  | { type: 'delete'; id: string }
  | { type: 'setDraft'; id: string; draft: string }
  | {
      type: 'record';
      id: string;
      name: string;
      isGroup: boolean;
      message: string;
      time: string;
    };

function reducer(state: ChatItem[], action: Action): ChatItem[] {
  switch (action.type) {
    case 'delete':
      return state.filter(chat => chat.id !== action.id);
    case 'togglePin':
      return state.map(chat =>
        chat.id === action.id ? { ...chat, pinned: !chat.pinned } : chat,
      );
    case 'toggleMute':
      return state.map(chat =>
        chat.id === action.id ? { ...chat, muted: !chat.muted } : chat,
      );
    case 'toggleArchive':
      return state.map(chat =>
        chat.id === action.id
          ? { ...chat, archived: !chat.archived, pinned: false }
          : chat,
      );
    case 'toggleUnread':
      return state.map(chat => {
        if (chat.id !== action.id) {
          return chat;
        }
        const isUnread = chat.unread > 0 || chat.markedUnread;
        return isUnread
          ? { ...chat, unread: 0, markedUnread: false }
          : { ...chat, markedUnread: true };
      });
    case 'markRead':
      return state.map(chat =>
        chat.id === action.id
          ? { ...chat, unread: 0, markedUnread: false }
          : chat,
      );
    case 'setDraft':
      return state.map(chat =>
        chat.id === action.id ? { ...chat, draft: action.draft } : chat,
      );
    case 'record': {
      const exists = state.some(chat => chat.id === action.id);
      if (exists) {
        return state.map(chat =>
          chat.id === action.id
            ? { ...chat, message: action.message, time: action.time, draft: '' }
            : chat,
        );
      }
      const created: ChatItem = {
        id: action.id,
        name: action.name,
        message: action.message,
        time: action.time,
        unread: 0,
        isGroup: action.isGroup,
        pinned: false,
        muted: false,
        archived: false,
        markedUnread: false,
        draft: '',
      };
      return [created, ...state];
    }
    default:
      return state;
  }
}

type ChatRef = { id: string; name: string; isGroup: boolean };

type ChatStoreValue = {
  chats: ChatItem[];
  togglePin: (id: string) => void;
  toggleMute: (id: string) => void;
  toggleArchive: (id: string) => void;
  toggleUnread: (id: string) => void;
  markRead: (id: string) => void;
  deleteChat: (id: string) => void;
  setDraft: (id: string, draft: string) => void;
  recordMessage: (chat: ChatRef, message: string, time: string) => void;
};

const ChatStoreContext = createContext<ChatStoreValue | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export function ChatStoreProvider({ children }: Props) {
  const [chats, dispatch] = useReducer(reducer, mockChats);

  const value = useMemo<ChatStoreValue>(
    () => ({
      chats,
      togglePin: id => dispatch({ type: 'togglePin', id }),
      toggleMute: id => dispatch({ type: 'toggleMute', id }),
      toggleArchive: id => dispatch({ type: 'toggleArchive', id }),
      toggleUnread: id => dispatch({ type: 'toggleUnread', id }),
      markRead: id => dispatch({ type: 'markRead', id }),
      deleteChat: id => dispatch({ type: 'delete', id }),
      setDraft: (id, draft) => dispatch({ type: 'setDraft', id, draft }),
      recordMessage: (chat, message, time) =>
        dispatch({
          type: 'record',
          id: chat.id,
          name: chat.name,
          isGroup: chat.isGroup,
          message,
          time,
        }),
    }),
    [chats],
  );

  return (
    <ChatStoreContext.Provider value={value}>
      {children}
    </ChatStoreContext.Provider>
  );
}

export function useChatStore() {
  const context = useContext(ChatStoreContext);
  if (!context) {
    throw new Error('useChatStore must be used within ChatStoreProvider');
  }
  return context;
}
