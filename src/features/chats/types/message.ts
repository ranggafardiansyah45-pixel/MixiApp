export type MessageStatus =
  | 'sending'
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed';

export type Message = {
  id: string;
  text: string;
  time: string;
  isMine: boolean;
  status?: MessageStatus;
  replyToId?: string;
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  forwarded?: boolean;
  reactions?: string[];
};
