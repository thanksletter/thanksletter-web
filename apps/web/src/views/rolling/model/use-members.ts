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
  const group = state.access.group;
  const manage = group?.owner === 'mine';
  const invitable =
    group && manage
      ? readFriends().friends.filter((friend) => !group.members.includes(friend.id))
      : [];

  function kick(id: string) {
    if (!group) return;
    notify(kickMember(group, id, (memberId) => personOf(memberId, state.userName).name));
    state.refresh();
  }

  function invite(id: string, name: string) {
    if (!group) return;
    notify(inviteMember(group, id, name));
    state.refresh();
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

  return { group, manage, invitable, kick, invite, leave, openManage };
}

export type Members = ReturnType<typeof useMembers>;
