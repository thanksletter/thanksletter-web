import type { PresenceMember } from '../../model/paper-presence';
import styles from '../rolling.module.scss';

type PresenceFaceProps = { member: PresenceMember };

export function PresenceFace({ member }: PresenceFaceProps) {
  return (
    <span className={styles.paperFace} data-tone={member.tone} title={member.name}>
      {member.name.slice(0, 1)}
    </span>
  );
}
