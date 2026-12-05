import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import type { Step } from '../../model/verify-config';
import styles from '../auth.module.scss';

type AuthViewProps = { view: Step; className?: string; actions: ReactNode; children: ReactNode };

export function AuthView({ view, className, actions, children }: AuthViewProps) {
  return (
    <section className={cx(styles.authView, className)} data-view={view}>
      <div className={styles.authBody}>{children}</div>
      <div className={cx(ui.dock, styles.dock)}>{actions}</div>
    </section>
  );
}
