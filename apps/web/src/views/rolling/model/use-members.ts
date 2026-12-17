import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import { readFriends } from '@/entities/friend';
import { inviteMember, kickMember, leaveGroup } from '@/features/manage-paper-members';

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

export function useMembers({ state, dialogs, menus, navigation, notify }: MemberDeps) {
  const queryClient = useQueryClient();
  const [invited, setInvited] = useState<string[]>([]);
  const group = state.access.group;
  const manage = group?.owner === 'mine';
  const invitable =
    group && manage
      ? readFriends().friends.filter(
          (friend) => !group.members.includes(friend.id) && !invited.includes(friend.id),
        )
      : [];

  const run = async (call: () => Promise<string>) => {
    try {
      notify(await call());
      return true;
    } catch (error) {
      notify(readErrorMessage(error));
      return false;
    }
  };

  async function kick(id: string) {
    if (!group) return;
    const name = personOf(id, state.userName).name;
    if (await run(() => kickMember(group, id, name))) state.refresh();
  }

  async function invite(id: string, name: string) {
    if (!group) return;
    if (await run(() => inviteMember(group, id, name))) setInvited((list) => [...list, id]);
  }

  async function leave() {
    if (!group) return;
    if (!(await run(() => leaveGroup(queryClient, group)))) return;
    dialogs.closeDialog('members');
    navigation.showHub();
  }

  function openManage() {
    menus.setMembersMenu(false);
    dialogs.openDialog('members');
  }

  return {
    group,
    manage,
    invitable,
    kick: (id: string) => void kick(id),
    invite: (id: string, name: string) => void invite(id, name),
    leave: () => void leave(),
    openManage,
  };
}

export type Members = ReturnType<typeof useMembers>;
