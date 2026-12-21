import type { MemberItem } from '@/features/manage-paper-members';

import { displayName, type Person, personOf, statusOf } from './people';
import type { Members } from './use-members';

function memberItem(
  myStatus: string,
  person: Person,
  maker: boolean,
  actionLabel: string,
  onAction: MemberItem['onAction'],
) {
  return {
    key: person.id,
    avatarName: person.name,
    name: displayName(person),
    tone: person.tone,
    sub: statusOf(person.id, myStatus),
    maker,
    actionLabel,
    onAction,
  };
}

export function memberItems(members: Members, userName: string, myStatus = '') {
  const { manage } = members;
  return {
    members: members.roster.map((member) => {
      const known = personOf(member.id, userName);
      const person = member.id === 'mine' ? known : { ...known, name: member.name };
      return memberItem(
        myStatus,
        person,
        member.owner,
        '내보내기',
        manage && member.id !== 'mine' ? () => members.kick(member.id) : null,
      );
    }),
    invitable: members.invitable.map((friend) => {
      const invited = members.pending.includes(friend.id);
      const item = memberItem(
        myStatus,
        personOf(friend.id, userName),
        false,
        invited ? '초대 취소' : '초대',
        invited ? () => members.cancelInvite(friend.id) : () => members.invite(friend.id),
      );
      const busy = members.busy(friend.id);
      return invited ? { ...item, sub: '초대 수락을 기다리고 있어요', busy } : { ...item, busy };
    }),
  };
}
