import type { PresenceMember } from '../../model/paper-presence';
import styles from '../rolling.module.scss';

type PresenceFaceProps = { member: PresenceMember; large?: boolean };

export function PresenceFace({ member, large }: PresenceFaceProps) {
  return (
    <span
      className={styles.paperFace}
      data-tone={member.tone}
      data-away={!member.viewing || undefined}
      data-large={large || undefined}
      title={member.name}
    >
      {member.name.slice(0, 1)}
    </span>
  );
}
