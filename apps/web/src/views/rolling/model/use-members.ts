import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useRef, useState } from 'react';

import { readFriends } from '@/entities/friend';
import { paperMembersQuery, sentInvites } from '@/entities/rolling-paper';
import { readUserSeq } from '@/entities/user';
import {
  cancelMemberInvite,
  inviteMember,
  kickMember,
  leaveGroup,
} from '@/features/manage-paper-members';

import { personOf } from './people';
import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperNavigation } from './use-paper-navigation';
import type { PaperState } from './use-paper-state';

type MemberDeps = {
  state: PaperState;
  dialogs: Dialogs;
  menus: PaperMenus;
  navigation: PaperNavigation;
  notify: (text: string) => void;
};

export type RosterMember = { id: string; name: string; owner: boolean };

type MemberConfirm = { kind: 'kick' | 'invited'; groupId: string; id: string; name: string };

export function useMembers({ state, dialogs, menus, navigation, notify }: MemberDeps) {
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<MemberConfirm | null>(null);
  const [, setVersion] = useState(0);
  const working = useRef(new Set<string>());
  const [busyKeys, setBusyKeys] = useState<string[]>([]);
  const group = state.access.group;
  const manage = group?.owner === 'mine';
  const paperId = group?.id ?? '';
  const { data: serverMembers } = useQuery({
    ...paperMembersQuery(paperId),
    enabled: paperId !== '',
  });
  const myUserSeq = readUserSeq();
  const roster: RosterMember[] = serverMembers
    ? serverMembers.map((member) => ({
        id: member.userSeq === myUserSeq ? 'mine' : String(member.userSeq),
        name: member.nickname,
        owner: member.owner,
      }))
    : (group?.members ?? []).map((id) => ({
        id,
        name: personOf(id, state.userName).name,
        owner: id === group?.owner,
      }));
  const memberIds = roster.map((member) => member.id);
  const pending = group ? sentInvites(group.id).filter((id) => !memberIds.includes(id)) : [];
  const invitable =
    group && manage
      ? readFriends()
          .friends.filter((friend) => !memberIds.includes(friend.id))
          .sort(
            (left, right) =>
              Number(pending.includes(right.id)) - Number(pending.includes(left.id)) ||
              left.name.localeCompare(right.name, 'ko'),
          )
      : [];
  const nameOf = (id: string) =>
    roster.find((member) => member.id === id && id !== 'mine')?.name ??
    personOf(id, state.userName).name;
  const refreshMembers = () =>
    queryClient.invalidateQueries({ queryKey: paperMembersQuery(paperId).queryKey });
  const rerender = () => setVersion((current) => current + 1);

  const run = async (call: () => Promise<string>) => {
    try {
      notify(await call());
      return true;
    } catch (error) {
      notify(readErrorMessage(error));
      return false;
    }
  };

  async function once(groupId: string, id: string, task: () => Promise<void>) {
    const key = `${groupId}:${id}`;
    if (working.current.has(key)) return;
    working.current.add(key);
    setBusyKeys([...working.current]);
    try {
      await task();
    } finally {
      working.current.delete(key);
      setBusyKeys([...working.current]);
    }
  }

  function kick(id: string) {
    if (!group) return;
    setConfirm({ kind: 'kick', groupId: group.id, id, name: nameOf(id) });
  }

  async function confirmKick() {
    const target = confirm;
    setConfirm(null);
    if (!group || target?.kind !== 'kick' || target.groupId !== group.id) return;
    if (!(await run(() => kickMember(group, target.id, target.name)))) return;
    void refreshMembers();
    state.refresh();
  }

  async function invite(id: string) {
    if (!group) return;
    const name = nameOf(id);
    await once(group.id, id, async () => {
      if (!(await run(() => inviteMember(group, id, name)))) return;
      setConfirm({ kind: 'invited', groupId: group.id, id, name });
    });
  }

  async function cancelInvite(groupId: string, id: string) {
    await once(groupId, id, async () => {
      await run(() => cancelMemberInvite(groupId, id, nameOf(id)));
      rerender();
      void refreshMembers();
    });
  }

  function cancelSentInvite() {
    const target = confirm;
    setConfirm(null);
    if (target?.kind === 'invited') void cancelInvite(target.groupId, target.id);
  }

  async function leave() {
    if (!group) return;
    if (!(await run(() => leaveGroup(queryClient, group)))) return;
    dialogs.closeDialog('members');
    navigation.showHub();
  }

  function openManage() {
    if (paperId !== '') void refreshMembers();
    menus.setMembersMenu(false);
    dialogs.openDialog('members');
  }

  return {
    group,
    manage,
    roster,
    invitable,
    pending,
    busy: (id: string) => (group ? busyKeys.includes(`${group.id}:${id}`) : false),
    kick,
    invite: (id: string) => void invite(id),
    cancelInvite: (id: string) => {
      if (group) void cancelInvite(group.id, id);
    },
    leave: () => void leave(),
    openManage,
    kickName: confirm?.kind === 'kick' ? confirm.name : null,
    invitedName: confirm?.kind === 'invited' ? confirm.name : null,
    confirmKick: () => void confirmKick(),
    cancelSentInvite,
    closeConfirm: () => setConfirm(null),
  };
}

export type Members = ReturnType<typeof useMembers>;
