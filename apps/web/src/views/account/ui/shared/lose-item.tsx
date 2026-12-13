import type { ReactNode } from 'react';

import styles from '../account.module.scss';

type LoseItemProps = { className: string; icon: ReactNode; children: ReactNode };

export function LoseItem({ className, icon, children }: LoseItemProps) {
  return (
    <li className={className}>
      <span className={styles.leaveLoseIcon}>{icon}</span>
      <span className={styles.leaveLoseLabel}>{children}</span>
    </li>
  );
}
