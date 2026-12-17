import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../auth.module.scss';

type AuthViewProps = { className?: string; actions: ReactNode; children: ReactNode };

export function AuthView({ className, actions, children }: AuthViewProps) {
  return (
    <section className={cx(styles.authView, className)}>
      <div className={styles.authBody}>{children}</div>
      <div className={cx(ui.dock, styles.dock)}>{actions}</div>
    </section>
  );
}
