export type ChatItem = {
  id: string;
  name: string;
  message: string;
  time: string;
  unread: number;
  isGroup: boolean;
  pinned: boolean;
  muted: boolean;
  archived: boolean;
  markedUnread: boolean;
  draft: string;
};
