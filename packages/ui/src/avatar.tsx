import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithoutRef } from 'react';

import styles from './ui.module.scss';

export type AvatarTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export function Avatar({
  tone,
  small,
  className,
  ...props
}: ComponentPropsWithoutRef<'span'> & { tone?: AvatarTone; small?: boolean }) {
  return (
    <span
      {...props}
      data-tone={tone}
      className={classNames(styles.avatar, small && styles.small, className)}
    />
  );
}
