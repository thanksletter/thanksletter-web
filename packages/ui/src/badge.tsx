import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithoutRef } from 'react';

import styles from './ui.module.scss';

export type BadgeTone = 'blue' | 'green' | 'red' | 'amber';

export function Badge({
  tone,
  status,
  className,
  ...props
}: ComponentPropsWithoutRef<'span'> & { tone?: BadgeTone; status?: boolean }) {
  return (
    <span
      {...props}
      data-tone={tone}
      className={classNames(styles.badge, status && styles.status, className)}
    />
  );
}
