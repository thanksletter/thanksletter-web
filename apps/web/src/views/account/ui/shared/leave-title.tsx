import type { ReactNode } from 'react';

import styles from '../account.module.scss';

type LeaveTitleProps = { children: ReactNode };

export function LeaveTitle({ children }: LeaveTitleProps) {
  return <h1 className={styles.leaveTitle}>{children}</h1>;
}
