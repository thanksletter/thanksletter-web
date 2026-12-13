import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../home-page.module.scss';

type PhoneProps = {
  small?: boolean;
  screenClassName?: string;
  children: ReactNode;
};

export function Phone({ small, screenClassName, children }: PhoneProps) {
  return (
    <div className={cx(styles.phone, small && styles.phoneSmall)} aria-hidden="true">
      <div className={cx(styles.phoneScreen, screenClassName)}>
        <span className={styles.phoneIsland} />
        <span className={styles.phoneTime}>9:41</span>
        {children}
        <span className={styles.phoneHome} />
      </div>
    </div>
  );
}
