export type GroupRole = 'admin' | 'member';

export type GroupMember = {
  id: string;
  name: string;
  role: GroupRole;
};

export type Group = {
  id: string;
  name: string;
  description: string;
  members: GroupMember[];
  muted: boolean;
  left: boolean;
  inviteCode: string;
};
