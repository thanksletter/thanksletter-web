import type { PresenceMember } from '../../model/paper-presence';
import styles from '../rolling.module.scss';
import { PresenceFace } from './presence-face';

type MembersMenuRowProps = { member: PresenceMember; live: boolean };

export function MembersMenuRow({ member, live }: MembersMenuRowProps) {
  return (
    <span className={styles.paperMembersRow} role="menuitem">
      <PresenceFace member={member} large />
      <span className={styles.paperMembersName}>
        {member.me ? `${member.name} (나)` : member.name}
      </span>
      <span className={styles.paperMembersTag} hidden={!member.owner}>
        만든 사람
      </span>
      <span
        className={styles.paperMembersState}
        data-viewing={member.viewing || undefined}
        hidden={!live}
      >
        {member.viewing ? '보는 중' : '자리 비움'}
      </span>
    </span>
  );
}
