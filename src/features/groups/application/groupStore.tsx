import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import type { Group, GroupMember, GroupRole } from '../types';
import { initialGroups } from '../data/mockGroups';

type PersonLike = { id: string; name: string };

type Action =
  | { type: 'create'; group: Group }
  | { type: 'add'; groupId: string; members: GroupMember[] }
  | { type: 'remove'; groupId: string; memberId: string }
  | { type: 'role'; groupId: string; memberId: string; role: GroupRole }
  | { type: 'leave'; groupId: string }
  | { type: 'info'; groupId: string; name: string; description: string }
  | { type: 'mute'; groupId: string }
  | { type: 'resetInvite'; groupId: string; code: string };

function update(
  state: Group[],
  groupId: string,
  change: (group: Group) => Group,
): Group[] {
  return state.map(group => (group.id === groupId ? change(group) : group));
}

function reducer(state: Group[], action: Action): Group[] {
  switch (action.type) {
    case 'create':
      return [action.group, ...state];
    case 'add':
      return update(state, action.groupId, group => {
        const fresh = action.members.filter(
          m => !group.members.some(existing => existing.id === m.id),
        );
        return { ...group, members: [...group.members, ...fresh] };
      });
    case 'remove':
      return update(state, action.groupId, group => ({
        ...group,
        members: group.members.filter(m => m.id !== action.memberId),
      }));
    case 'role':
      return update(state, action.groupId, group => ({
        ...group,
        members: group.members.map(m =>
          m.id === action.memberId ? { ...m, role: action.role } : m,
        ),
      }));
    case 'leave':
      return update(state, action.groupId, group => {
        const rest = group.members.filter(m => m.id !== 'me');
        const hasAdmin = rest.some(m => m.role === 'admin');
        const members =
          !hasAdmin && rest.length > 0
            ? rest.map((m, i) => (i === 0 ? { ...m, role: 'admin' as const } : m))
            : rest;
        return { ...group, members, left: true };
      });
    case 'info':
      return update(state, action.groupId, group => ({
        ...group,
        name: action.name,
        description: action.description,
      }));
    case 'mute':
      return update(state, action.groupId, group => ({
        ...group,
        muted: !group.muted,
      }));
    case 'resetInvite':
      return update(state, action.groupId, group => ({
        ...group,
        inviteCode: action.code,
      }));
    default:
      return state;
  }
}

function randomCode() {
  return Math.random().toString(36).slice(2, 10);
}

type GroupsValue = {
  groups: Group[];
  getGroup: (id: string) => Group | undefined;
  isAdmin: (id: string) => boolean;
  createGroup: (
    name: string,
    description: string,
    people: PersonLike[],
  ) => string;
  addMembers: (groupId: string, people: PersonLike[]) => void;
  removeMember: (groupId: string, memberId: string) => void;
  setRole: (groupId: string, memberId: string, role: GroupRole) => void;
  leaveGroup: (groupId: string) => void;
  updateInfo: (groupId: string, name: string, description: string) => void;
  toggleMute: (groupId: string) => void;
  resetInvite: (groupId: string) => void;
};

const GroupsContext = createContext<GroupsValue | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export function GroupProvider({ children }: Props) {
  const [groups, dispatch] = useReducer(reducer, initialGroups);

  const value = useMemo<GroupsValue>(
    () => ({
      groups,
      getGroup: id => groups.find(g => g.id === id),
      isAdmin: id => {
        const group = groups.find(g => g.id === id);
        if (!group || group.left) {
          return false;
        }
        const me = group.members.find(m => m.id === 'me');
        return me ? me.role === 'admin' : false;
      },
      createGroup: (name, description, people) => {
        const id = 'g-' + Date.now();
        const members: GroupMember[] = [
          { id: 'me', name: 'You', role: 'admin' },
          ...people.map(p => ({
            id: p.id,
            name: p.name,
            role: 'member' as const,
          })),
        ];
        dispatch({
          type: 'create',
          group: {
            id,
            name,
            description,
            members,
            muted: false,
            left: false,
            inviteCode: randomCode(),
          },
        });
        return id;
      },
      addMembers: (groupId, people) =>
        dispatch({
          type: 'add',
          groupId,
          members: people.map(p => ({
            id: p.id,
            name: p.name,
            role: 'member' as const,
          })),
        }),
      removeMember: (groupId, memberId) =>
        dispatch({ type: 'remove', groupId, memberId }),
      setRole: (groupId, memberId, role) =>
        dispatch({ type: 'role', groupId, memberId, role }),
      leaveGroup: groupId => dispatch({ type: 'leave', groupId }),
      updateInfo: (groupId, name, description) =>
        dispatch({ type: 'info', groupId, name, description }),
      toggleMute: groupId => dispatch({ type: 'mute', groupId }),
      resetInvite: groupId =>
        dispatch({ type: 'resetInvite', groupId, code: randomCode() }),
    }),
    [groups],
  );

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  );
}

export function useGroups() {
  const context = useContext(GroupsContext);
  if (!context) {
    throw new Error('useGroups must be used within GroupProvider');
  }
  return context;
}
