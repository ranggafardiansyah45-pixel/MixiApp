import type { FriendRequest, MessageRequest, Person } from '../types';

export const initialFriends: Person[] = [
  { id: 'f1', name: 'Rangga', username: 'rangga' },
  { id: 'f2', name: 'Sarah Amelia', username: 'sarahamelia' },
  { id: 'f3', name: 'Dika Pratama', username: 'dikap' },
  { id: 'f4', name: 'Nayla Putri', username: 'naylaputri' },
];

export const initialRequests: FriendRequest[] = [
  {
    id: 'fr-in-1',
    person: { id: 'p1', name: 'Gita Maharani', username: 'gitam' },
    direction: 'incoming',
    status: 'pending',
  },
  {
    id: 'fr-in-2',
    person: { id: 'p2', name: 'Hendra Saputra', username: 'hendras' },
    direction: 'incoming',
    status: 'pending',
  },
];

export const initialMessageRequests: MessageRequest[] = [
  {
    id: 'mr-1',
    person: { id: 'p3', name: 'Fajar Nugroho', username: 'fajarn' },
    messages: ['Hi, saw your story!', 'Can we talk for a moment?'],
    time: '10.05',
  },
  {
    id: 'mr-2',
    person: { id: 'p4', name: 'Intan Permata', username: 'intanp' },
    messages: ['Hello, I got your number from a friend.'],
    time: '08.30',
  },
];
