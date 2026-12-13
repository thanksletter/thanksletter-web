import type { ReactNode } from 'react';

import styles from './app-shell.module.scss';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>Thanks Letter 관리자</header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
