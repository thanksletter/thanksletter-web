import type { PresenceMember } from '../../model/paper-presence';
import styles from '../rolling.module.scss';
import { MemberAvatar } from './member-avatar';
import { MemberFriendButton } from './member-friend-button';

type MembersMenuRowProps = { member: PresenceMember; live: boolean };

export function MembersMenuRow({ member, live }: MembersMenuRowProps) {
  const name = member.me ? `${member.name} (나)` : member.name;
  const label = [
    name,
    member.owner ? '만든 사람' : '',
    live ? (member.viewing ? '보는 중' : '미접속') : '',
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <div className={styles.paperMembersRow} role="group" aria-label={label}>
      <MemberAvatar member={member} live={live} />
      <span className={styles.paperMembersName}>{name}</span>
      <MemberFriendButton member={member} />
    </div>
  );
}
