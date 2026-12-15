import { JOINED } from '@/entities/user';

import styles from '../account.module.scss';

export function ProfileMeta() {
  return (
    <p className={styles.accountMeta}>
      <span>{JOINED}</span>
    </p>
  );
}
