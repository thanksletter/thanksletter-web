import type { SuspendInfoItem } from '../../model/suspension';
import styles from '../account.module.scss';

type SuspendInfoRowProps = { item: SuspendInfoItem };

export function SuspendInfoRow({ item }: SuspendInfoRowProps) {
  return (
    <div className={styles.suspendInfoRow}>
      <dt className={styles.suspendInfoLabel}>{item.label}</dt>
      <dd className={styles.suspendInfoValue}>
        <span className={styles.suspendInfoMain}>{item.main}</span>
        <span className={styles.suspendInfoSub}>{item.sub}</span>
      </dd>
    </div>
  );
}
