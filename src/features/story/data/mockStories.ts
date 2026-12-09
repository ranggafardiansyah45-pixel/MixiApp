import type { Note, StoryItem, StoryUser } from '../types';

export const STORY_BACKGROUNDS = [
  '#2A3F5F',
  '#4A2C5E',
  '#1F5F5B',
  '#5F3A1F',
  '#5E2C3F',
  '#2F3B4A',
];

export const initialMine: StoryItem[] = [
  {
    id: 'm1',
    text: 'Good morning everyone ☀️',
    background: STORY_BACKGROUNDS[0],
    time: '08.10',
    viewers: ['Rangga', 'Sarah Amelia'],
  },
];

export const initialOthers: StoryUser[] = [
  {
    id: 'u1',
    name: 'Rangga',
    items: [
      {
        id: 'u1-1',
        text: 'Weekend plans: coffee and code ☕',
        background: STORY_BACKGROUNDS[2],
        time: '09.15',
        viewers: [],
      },
      {
        id: 'u1-2',
        text: 'Building something new 🚀',
        background: STORY_BACKGROUNDS[1],
        time: '10.40',
        viewers: [],
      },
    ],
  },
  {
    id: 'u2',
    name: 'Sarah Amelia',
    items: [
      {
        id: 'u2-1',
        text: 'Sunset today was unreal 🌇',
        background: STORY_BACKGROUNDS[3],
        time: '07.55',
        viewers: [],
      },
    ],
  },
  {
    id: 'u3',
    name: 'Dika Pratama',
    items: [
      {
        id: 'u3-1',
        text: 'New week, new goals 💪',
        background: STORY_BACKGROUNDS[4],
        time: '06.30',
        viewers: [],
      },
    ],
  },
];

export const initialArchive: StoryItem[] = [
  {
    id: 'a1',
    text: 'Throwback to last month 🌿',
    background: STORY_BACKGROUNDS[5],
    time: 'Yesterday',
    viewers: ['Rangga'],
  },
  {
    id: 'a2',
    text: 'Fresh start 🎯',
    background: STORY_BACKGROUNDS[2],
    time: '2 days ago',
    viewers: ['Sarah Amelia', 'Dika Pratama'],
  },
];

export const initialNotes: Note[] = [
  { id: 'n1', name: 'Nayla Putri', text: 'Busy today 📚' },
  { id: 'n2', name: 'Rangga', text: 'Available 🎧' },
];
