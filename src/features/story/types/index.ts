export type StoryAudience = 'everyone' | 'contacts' | 'except' | 'only';

export type StoryItem = {
  id: string;
  text: string;
  background: string;
  time: string;
  viewers: string[];
};

export type StoryUser = {
  id: string;
  name: string;
  items: StoryItem[];
};

export type Note = {
  id: string;
  name: string;
  text: string;
};
