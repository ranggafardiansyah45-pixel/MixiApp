export type CallKind = 'voice' | 'video';
export type CallDirection = 'incoming' | 'outgoing';
export type CallResult = 'completed' | 'missed' | 'declined' | 'cancelled';
export type CallPhase =
  | 'incoming'
  | 'outgoing'
  | 'connecting'
  | 'active'
  | 'reconnecting'
  | 'ended';

export type CallRecord = {
  id: string;
  name: string;
  kind: CallKind;
  direction: CallDirection;
  result: CallResult;
  time: string;
  duration: number;
  participants?: string[];
};

export type CallSession = {
  id: string;
  name: string;
  kind: CallKind;
  direction: CallDirection;
  participants: string[];
  phase: CallPhase;
  startedAt: number | null;
  muted: boolean;
  speaker: boolean;
  cameraOn: boolean;
  frontCamera: boolean;
  minimized: boolean;
};
