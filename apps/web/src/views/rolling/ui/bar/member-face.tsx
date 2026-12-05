import { PersonAvatar } from '@thanksletter/ui';

import type { Person } from '../../model/people';
import styles from '../rolling.module.scss';

type MemberFaceProps = { person: Person };

export function MemberFace({ person }: MemberFaceProps) {
  return <PersonAvatar name={person.name} tone={person.tone} small className={styles.paperFace} />;
}
