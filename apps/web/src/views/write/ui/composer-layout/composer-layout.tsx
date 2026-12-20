import type { ReactNode } from 'react';

import styles from '../write-page.module.scss';

export function ComposerLayout({ children }: { children: ReactNode }) {
  return <div className={styles.composer}>{children}</div>;
}
