import type { Suspension } from '@/entities/user';

import { suspendInfo } from '../../model/suspension';
import styles from '../account.module.scss';
import { SuspendInfoRow } from './suspend-info-row';

type SuspendInfoProps = { suspension: Suspension };

export function SuspendInfo({ suspension }: SuspendInfoProps) {
  return (
    <dl className={styles.suspendInfo}>
      {suspendInfo(suspension).map((item) => (
        <SuspendInfoRow key={item.label} item={item} />
      ))}
    </dl>
  );
}
