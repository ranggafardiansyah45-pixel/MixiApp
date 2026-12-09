import type { Group } from '../types';

export const initialGroups: Group[] = [
  {
    id: '3',
    name: 'Mixi Group',
    description: 'Our daily hangout',
    muted: false,
    left: false,
    inviteCode: 'mixi3a9f',
    members: [
      { id: 'me', name: 'You', role: 'member' },
      { id: 'f1', name: 'Rangga', role: 'admin' },
      { id: 'f2', name: 'Sarah Amelia', role: 'member' },
      { id: 'f3', name: 'Dika Pratama', role: 'member' },
    ],
  },
];
