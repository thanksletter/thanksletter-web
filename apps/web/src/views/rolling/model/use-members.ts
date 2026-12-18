import { useState } from 'react';

import { readFriends } from '@/entities/friend';
import { sentInvites } from '@/entities/rolling-paper';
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

type MemberConfirm = { kind: 'kick' | 'invited'; groupId: string; id: string; name: string };

export function useMembers({ state, dialogs, menus, navigation, notify }: MemberDeps) {
  const [confirm, setConfirm] = useState<MemberConfirm | null>(null);
  const [, setVersion] = useState(0);
  const group = state.access.group;
  const manage = group?.owner === 'mine';
  const pending = group ? sentInvites(group.id) : [];
  const invitable =
    group && manage
      ? readFriends()
          .friends.filter((friend) => !group.members.includes(friend.id))
          .sort(
            (left, right) =>
              Number(pending.includes(right.id)) - Number(pending.includes(left.id)) ||
              left.name.localeCompare(right.name, 'ko'),
          )
      : [];
  const nameOf = (id: string) => personOf(id, state.userName).name;
  const rerender = () => setVersion((current) => current + 1);

  function kick(id: string) {
    if (!group) return;
    setConfirm({ kind: 'kick', groupId: group.id, id, name: nameOf(id) });
  }

  function confirmKick() {
    const target = confirm;
    setConfirm(null);
    if (!group || target?.kind !== 'kick' || target.groupId !== group.id) return;
    notify(kickMember(group, target.id, nameOf));
    state.refresh();
  }

  function invite(id: string) {
    if (!group) return;
    notify(inviteMember(group, id, nameOf(id)));
    setConfirm({ kind: 'invited', groupId: group.id, id, name: nameOf(id) });
  }

  function cancelInvite(groupId: string, id: string) {
    notify(cancelMemberInvite(groupId, id, nameOf(id)));
    rerender();
  }

  function cancelSentInvite() {
    const target = confirm;
    setConfirm(null);
    if (target?.kind === 'invited') cancelInvite(target.groupId, target.id);
  }

  function leave() {
    if (!group) return;
    const message = leaveGroup(group);
    dialogs.closeDialog('members');
    notify(message);
    navigation.loadPaper('mine');
  }

  function openManage() {
    menus.setMembersMenu(false);
    dialogs.openDialog('members');
  }

  return {
    group,
    manage,
    invitable,
    pending,
    kick,
    invite,
    cancelInvite: (id: string) => {
      if (group) cancelInvite(group.id, id);
    },
    leave,
    openManage,
    kickName: confirm?.kind === 'kick' ? confirm.name : null,
    invitedName: confirm?.kind === 'invited' ? confirm.name : null,
    confirmKick,
    cancelSentInvite,
    closeConfirm: () => setConfirm(null),
  };
}

export type Members = ReturnType<typeof useMembers>;
