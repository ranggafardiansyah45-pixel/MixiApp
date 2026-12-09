import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type {
  CallKind,
  CallPhase,
  CallRecord,
  CallResult,
  CallSession,
} from '../types';
import { initialHistory } from '../data/mockCalls';

type ToggleKey = 'muted' | 'speaker' | 'cameraOn' | 'frontCamera';

type State = {
  history: CallRecord[];
  session: CallSession | null;
};

type Action =
  | { type: 'start'; session: CallSession }
  | { type: 'phase'; phase: CallPhase; startedAt?: number }
  | { type: 'toggle'; key: ToggleKey }
  | { type: 'minimize'; value: boolean }
  | { type: 'end'; result: CallResult; time: string }
  | { type: 'clear' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      return { ...state, session: action.session };
    case 'phase':
      return state.session
        ? {
            ...state,
            session: {
              ...state.session,
              phase: action.phase,
              startedAt:
                action.startedAt !== undefined
                  ? action.startedAt
                  : state.session.startedAt,
            },
          }
        : state;
    case 'toggle':
      return state.session
        ? {
            ...state,
            session: {
              ...state.session,
              [action.key]: !state.session[action.key],
            },
          }
        : state;
    case 'minimize':
      return state.session
        ? {
            ...state,
            session: { ...state.session, minimized: action.value },
          }
        : state;
    case 'end': {
      const s = state.session;
      if (!s || s.phase === 'ended') {
        return state;
      }
      const duration = s.startedAt
        ? Math.max(0, Math.floor((Date.now() - s.startedAt) / 1000))
        : 0;
      const record: CallRecord = {
        id: 'c-' + Date.now(),
        name: s.name,
        kind: s.kind,
        direction: s.direction,
        result: action.result,
        time: action.time,
        duration,
        participants: s.participants.length > 1 ? s.participants : undefined,
      };
      return {
        history: [record, ...state.history],
        session: { ...s, phase: 'ended', minimized: false },
      };
    }
    case 'clear':
      return { ...state, session: null };
    default:
      return state;
  }
}

function nowTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(d.getHours()) + '.' + pad(d.getMinutes());
}

function makeSession(
  name: string,
  kind: CallKind,
  direction: 'incoming' | 'outgoing',
  participants: string[],
): CallSession {
  return {
    id: 'call-' + Date.now(),
    name,
    kind,
    direction,
    participants,
    phase: direction === 'incoming' ? 'incoming' : 'outgoing',
    startedAt: null,
    muted: false,
    speaker: kind === 'video',
    cameraOn: kind === 'video',
    frontCamera: true,
    minimized: false,
  };
}

type CallValue = State & {
  inCall: boolean;
  startCall: (name: string, kind: CallKind, participants?: string[]) => void;
  receiveCall: (name: string, kind: CallKind) => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  toggle: (key: ToggleKey) => void;
  setMinimized: (value: boolean) => void;
};

const CallContext = createContext<CallValue | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export function CallProvider({ children }: Props) {
  const [state, dispatch] = useReducer(reducer, {
    history: initialHistory,
    session: null,
  });

  const sessionId = state.session ? state.session.id : '';
  const phase = state.session ? state.session.phase : '';

  useEffect(() => {
    if (!sessionId) {
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (phase === 'outgoing') {
      timers.push(
        setTimeout(() => dispatch({ type: 'phase', phase: 'connecting' }), 1000),
      );
    }
    if (phase === 'connecting') {
      timers.push(
        setTimeout(
          () =>
            dispatch({ type: 'phase', phase: 'active', startedAt: Date.now() }),
          1500,
        ),
      );
    }
    if (phase === 'incoming') {
      timers.push(
        setTimeout(
          () => dispatch({ type: 'end', result: 'missed', time: nowTime() }),
          25000,
        ),
      );
    }
    if (phase === 'ended') {
      timers.push(setTimeout(() => dispatch({ type: 'clear' }), 1000));
    }
    return () => timers.forEach(clearTimeout);
  }, [sessionId, phase]);

  const value = useMemo<CallValue>(() => {
    const busy = Boolean(state.session && state.session.phase !== 'ended');
    return {
      ...state,
      inCall: busy,
      startCall: (name, kind, participants) => {
        if (busy) {
          return;
        }
        dispatch({
          type: 'start',
          session: makeSession(
            name,
            kind,
            'outgoing',
            participants && participants.length > 0 ? participants : [name],
          ),
        });
      },
      receiveCall: (name, kind) => {
        if (busy) {
          return;
        }
        dispatch({
          type: 'start',
          session: makeSession(name, kind, 'incoming', [name]),
        });
      },
      acceptCall: () => dispatch({ type: 'phase', phase: 'connecting' }),
      declineCall: () =>
        dispatch({ type: 'end', result: 'declined', time: nowTime() }),
      endCall: () => {
        const s = state.session;
        if (!s) {
          return;
        }
        const result: CallResult = s.startedAt
          ? 'completed'
          : s.direction === 'outgoing'
          ? 'cancelled'
          : 'declined';
        dispatch({ type: 'end', result, time: nowTime() });
      },
      toggle: key => dispatch({ type: 'toggle', key }),
      setMinimized: minimized => dispatch({ type: 'minimize', value: minimized }),
    };
  }, [state]);

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCalls() {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCalls must be used within CallProvider');
  }
  return context;
}
