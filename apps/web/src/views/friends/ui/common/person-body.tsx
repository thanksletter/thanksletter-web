import type { ReactNode } from 'react';

import styles from '../friends-page.module.scss';

type PersonBodyProps = { name: string; sub: string; children?: ReactNode };

export function PersonBody({ name, sub, children }: PersonBodyProps) {
  return (
    <span className={styles.peopleBody}>
      <span className={styles.peopleName}>{name}</span>
      <span className={styles.peoplePhone}>{sub}</span>
      {children}
    </span>
  );
}
