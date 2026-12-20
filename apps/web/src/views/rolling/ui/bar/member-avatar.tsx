import { CrownIcon } from '@thanksletter/ui';

import type { PresenceMember } from '../../model/paper-presence';
import styles from '../rolling.module.scss';

type MemberAvatarProps = { member: PresenceMember; live: boolean };

export function MemberAvatar({ member, live }: MemberAvatarProps) {
  return (
    <span className={styles.paperFace} data-tone={member.tone} data-large="" aria-hidden="true">
      {member.name.slice(0, 1)}
      {member.owner && <CrownIcon className={styles.paperFaceCrown} />}
      {live && <span className={styles.paperFaceDot} data-viewing={member.viewing || undefined} />}
    </span>
  );
}
