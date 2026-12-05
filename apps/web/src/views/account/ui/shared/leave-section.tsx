import type { ReactNode } from 'react';

import styles from '../account.module.scss';

type LeaveSectionProps = { title: string; children: ReactNode };

export function LeaveSection({ title, children }: LeaveSectionProps) {
  return (
    <section>
      <h2 className={styles.leaveSubtitle}>{title}</h2>
      {children}
    </section>
  );
}
