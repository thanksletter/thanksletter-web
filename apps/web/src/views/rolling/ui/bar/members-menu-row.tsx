import { PersonAvatar } from '@thanksletter/ui';

import { displayName, type Person } from '../../model/people';
import styles from '../rolling.module.scss';

type MembersMenuRowProps = { person: Person; maker: boolean };

export function MembersMenuRow({ person, maker }: MembersMenuRowProps) {
  return (
    <span className={styles.paperMembersRow} role="menuitem">
      <PersonAvatar name={person.name} tone={person.tone} small />
      <span className={styles.paperMembersName}>{displayName(person)}</span>
      <span className={styles.paperMembersTag} hidden={!maker}>
        만든 사람
      </span>
    </span>
  );
}
