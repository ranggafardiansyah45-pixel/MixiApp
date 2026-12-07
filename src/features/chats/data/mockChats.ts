import type { ChatItem } from '../types/chat';

const base = {
  pinned: false,
  muted: false,
  archived: false,
  markedUnread: false,
  draft: '',
};

export const mockChats: ChatItem[] = [
  {
    ...base,
    id: '1',
    name: 'Rangga',
    message: 'See you later bro!',
    time: '14.32',
    unread: 2,
    isGroup: false,
  },
  {
    ...base,
    id: '2',
    name: 'Sarah Amelia',
    message: 'Okay, sounds good',
    time: '13.50',
    unread: 0,
    isGroup: false,
  },
  {
    ...base,
    id: '3',
    name: 'Mixi Group',
    message: "Rangga: Let's go!",
    time: '12.20',
    unread: 5,
    isGroup: true,
  },
  {
    ...base,
    id: '4',
    name: 'Dika Pratama',
    message: 'Sent a photo',
    time: '11.15',
    unread: 0,
    isGroup: false,
  },
  {
    ...base,
    id: '5',
    name: 'Nayla Putri',
    message: 'Thank you!',
    time: '09.47',
    unread: 0,
    isGroup: false,
  },
];
