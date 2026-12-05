import type { MemberItem } from '@/features/manage-paper-members';

import { displayName, type Person, personOf, statusOf } from './people';
import type { Members } from './use-members';

function memberItem(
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
    sub: statusOf(person.id),
    maker,
    actionLabel,
    onAction,
  };
}

export function memberItems(members: Members, userName: string) {
  const { group, manage } = members;
  return {
    members: (group?.members ?? []).map((id) =>
      memberItem(
        personOf(id, userName),
        id === group?.owner,
        '내보내기',
        manage && id !== 'mine' ? () => members.kick(id) : null,
      ),
    ),
    invitable: members.invitable.map((friend) =>
      memberItem(personOf(friend.id, userName), false, '초대', () =>
        members.invite(friend.id, friend.name),
      ),
    ),
  };
}
