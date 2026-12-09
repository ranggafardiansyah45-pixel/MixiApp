import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import type {
  FriendRequest,
  MessageRequest,
  Person,
  ReportReason,
} from '../types';
import {
  initialFriends,
  initialMessageRequests,
  initialRequests,
} from '../data/mockFriendship';

type State = {
  requests: FriendRequest[];
  friends: Person[];
  messageRequests: MessageRequest[];
  blocked: Person[];
  reports: { personId: string; reason: ReportReason }[];
};

type Action =
  | { type: 'send'; person: Person }
  | { type: 'cancel'; id: string }
  | { type: 'accept'; id: string }
  | { type: 'decline'; id: string }
  | { type: 'removeFriend'; personId: string }
  | { type: 'deleteMessage'; id: string }
  | { type: 'block'; person: Person }
  | { type: 'unblock'; personId: string }
  | {
      type: 'report';
      person: Person;
      reason: ReportReason;
      messageRequestId?: string;
    };

const initialState: State = {
  requests: initialRequests,
  friends: initialFriends,
  messageRequests: initialMessageRequests,
  blocked: [],
  reports: [],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'send': {
      const person = action.person;
      const duplicate = state.requests.some(
        r => r.person.id === person.id && r.status === 'pending',
      );
      const isFriend = state.friends.some(f => f.id === person.id);
      const isBlocked = state.blocked.some(b => b.id === person.id);
      if (duplicate || isFriend || isBlocked) {
        return state;
      }
      const request: FriendRequest = {
        id: 'fr-out-' + person.id + '-' + state.requests.length,
        person,
        direction: 'outgoing',
        status: 'pending',
      };
      return { ...state, requests: [...state.requests, request] };
    }
    case 'cancel':
      return {
        ...state,
        requests: state.requests.map(r =>
          r.id === action.id &&
          r.direction === 'outgoing' &&
          r.status === 'pending'
            ? { ...r, status: 'cancelled' }
            : r,
        ),
      };
    case 'accept': {
      const target = state.requests.find(
        r =>
          r.id === action.id &&
          r.direction === 'incoming' &&
          r.status === 'pending',
      );
      if (!target) {
        return state;
      }
      const already = state.friends.some(f => f.id === target.person.id);
      return {
        ...state,
        requests: state.requests.map(r =>
          r.id === action.id ? { ...r, status: 'accepted' } : r,
        ),
        friends: already ? state.friends : [...state.friends, target.person],
      };
    }
    case 'decline':
      return {
        ...state,
        requests: state.requests.map(r =>
          r.id === action.id &&
          r.direction === 'incoming' &&
          r.status === 'pending'
            ? { ...r, status: 'declined' }
            : r,
        ),
      };
    case 'removeFriend':
      return {
        ...state,
        friends: state.friends.filter(f => f.id !== action.personId),
      };
    case 'deleteMessage':
      return {
        ...state,
        messageRequests: state.messageRequests.filter(m => m.id !== action.id),
      };
    case 'block': {
      const person = action.person;
      const alreadyBlocked = state.blocked.some(b => b.id === person.id);
      return {
        ...state,
        requests: state.requests.map(r =>
          r.person.id === person.id && r.status === 'pending'
            ? {
                ...r,
                status: r.direction === 'outgoing' ? 'cancelled' : 'declined',
              }
            : r,
        ),
        friends: state.friends.filter(f => f.id !== person.id),
        messageRequests: state.messageRequests.filter(
          m => m.person.id !== person.id,
        ),
        blocked: alreadyBlocked ? state.blocked : [...state.blocked, person],
      };
    }
    case 'unblock':
      return {
        ...state,
        blocked: state.blocked.filter(b => b.id !== action.personId),
      };
    case 'report':
      return {
        ...state,
        reports: [
          ...state.reports,
          { personId: action.person.id, reason: action.reason },
        ],
        messageRequests: action.messageRequestId
          ? state.messageRequests.filter(m => m.id !== action.messageRequestId)
          : state.messageRequests,
      };
    default:
      return state;
  }
}

type FriendshipValue = State & {
  sendRequest: (person: Person) => void;
  cancelRequest: (id: string) => void;
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  removeFriend: (personId: string) => void;
  acceptMessageRequest: (id: string) => void;
  deleteMessageRequest: (id: string) => void;
  blockUser: (person: Person) => void;
  unblockUser: (personId: string) => void;
  reportUser: (
    person: Person,
    reason: ReportReason,
    messageRequestId?: string,
  ) => void;
  isBlocked: (personId: string) => boolean;
  isFriend: (personId: string) => boolean;
  pendingOutgoingId: (personId: string) => string | undefined;
  incomingCount: number;
};

const FriendshipContext = createContext<FriendshipValue | undefined>(
  undefined,
);

type Props = {
  children: React.ReactNode;
};

export function FriendshipProvider({ children }: Props) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo<FriendshipValue>(
    () => ({
      ...state,
      sendRequest: person => dispatch({ type: 'send', person }),
      cancelRequest: id => dispatch({ type: 'cancel', id }),
      acceptRequest: id => dispatch({ type: 'accept', id }),
      declineRequest: id => dispatch({ type: 'decline', id }),
      removeFriend: personId => dispatch({ type: 'removeFriend', personId }),
      acceptMessageRequest: id => dispatch({ type: 'deleteMessage', id }),
      deleteMessageRequest: id => dispatch({ type: 'deleteMessage', id }),
      blockUser: person => dispatch({ type: 'block', person }),
      unblockUser: personId => dispatch({ type: 'unblock', personId }),
      reportUser: (person, reason, messageRequestId) =>
        dispatch({ type: 'report', person, reason, messageRequestId }),
      isBlocked: personId => state.blocked.some(b => b.id === personId),
      isFriend: personId => state.friends.some(f => f.id === personId),
      pendingOutgoingId: personId =>
        state.requests.find(
          r =>
            r.person.id === personId &&
            r.direction === 'outgoing' &&
            r.status === 'pending',
        )?.id,
      incomingCount: state.requests.filter(
        r => r.direction === 'incoming' && r.status === 'pending',
      ).length,
    }),
    [state],
  );

  return (
    <FriendshipContext.Provider value={value}>
      {children}
    </FriendshipContext.Provider>
  );
}

export function useFriendship() {
  const context = useContext(FriendshipContext);
  if (!context) {
    throw new Error('useFriendship must be used within FriendshipProvider');
  }
  return context;
}
