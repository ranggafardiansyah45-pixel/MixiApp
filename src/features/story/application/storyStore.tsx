import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import type { Note, StoryAudience, StoryItem, StoryUser } from '../types';
import {
  initialArchive,
  initialMine,
  initialNotes,
  initialOthers,
} from '../data/mockStories';

type State = {
  mine: StoryItem[];
  others: StoryUser[];
  viewed: string[];
  archive: StoryItem[];
  audience: StoryAudience;
  myNote: string;
  notes: Note[];
  muted: string[];
};

type Action =
  | { type: 'add'; item: StoryItem }
  | { type: 'delete'; id: string }
  | { type: 'view'; id: string }
  | { type: 'audience'; audience: StoryAudience }
  | { type: 'note'; text: string }
  | { type: 'mute'; userId: string };

const initialState: State = {
  mine: initialMine,
  others: initialOthers,
  viewed: [],
  archive: initialArchive,
  audience: 'everyone',
  myNote: '',
  notes: initialNotes,
  muted: [],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add':
      return { ...state, mine: [...state.mine, action.item] };
    case 'delete':
      return {
        ...state,
        mine: state.mine.filter(item => item.id !== action.id),
      };
    case 'view':
      return state.viewed.includes(action.id)
        ? state
        : { ...state, viewed: [...state.viewed, action.id] };
    case 'audience':
      return { ...state, audience: action.audience };
    case 'note':
      return { ...state, myNote: action.text };
    case 'mute':
      return {
        ...state,
        muted: state.muted.includes(action.userId)
          ? state.muted.filter(id => id !== action.userId)
          : [...state.muted, action.userId],
      };
    default:
      return state;
  }
}

function nowTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(d.getHours()) + '.' + pad(d.getMinutes());
}

type StoryValue = State & {
  addStory: (text: string, background: string) => void;
  deleteStory: (id: string) => void;
  markViewed: (id: string) => void;
  setAudience: (audience: StoryAudience) => void;
  setMyNote: (text: string) => void;
  toggleMute: (userId: string) => void;
  isUnseen: (user: StoryUser) => boolean;
};

const StoryContext = createContext<StoryValue | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export function StoryProvider({ children }: Props) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo<StoryValue>(
    () => ({
      ...state,
      addStory: (text, background) =>
        dispatch({
          type: 'add',
          item: {
            id: 's-' + Date.now(),
            text,
            background,
            time: nowTime(),
            viewers: [],
          },
        }),
      deleteStory: id => dispatch({ type: 'delete', id }),
      markViewed: id => dispatch({ type: 'view', id }),
      setAudience: audience => dispatch({ type: 'audience', audience }),
      setMyNote: text => dispatch({ type: 'note', text }),
      toggleMute: userId => dispatch({ type: 'mute', userId }),
      isUnseen: user => user.items.some(item => !state.viewed.includes(item.id)),
    }),
    [state],
  );

  return (
    <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
  );
}

export function useStoryStore() {
  const context = useContext(StoryContext);
  if (!context) {
    throw new Error('useStoryStore must be used within StoryProvider');
  }
  return context;
}
