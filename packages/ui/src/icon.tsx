import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithoutRef } from 'react';

import styles from './ui.module.scss';

export function Icon({ className, children, ...props }: ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
      className={classNames(styles.icon, className)}
    >
      {children}
    </svg>
  );
}
