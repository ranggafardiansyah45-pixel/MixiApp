export type Person = {
  id: string;
  name: string;
  username: string;
};

export type FriendRequestStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'cancelled';

export type FriendRequest = {
  id: string;
  person: Person;
  direction: 'incoming' | 'outgoing';
  status: FriendRequestStatus;
};

export type MessageRequest = {
  id: string;
  person: Person;
  messages: string[];
  time: string;
};

export type ReportReason = 'Spam' | 'Scam' | 'Harassment' | 'Abuse';
