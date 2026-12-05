import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef } from 'react';

import styles from './controls.module.scss';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'quiet';
  fullWidth?: boolean;
};

export function Button({
  className,
  variant = 'primary',
  fullWidth,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={classNames(styles.button, styles[variant], fullWidth && styles.full, className)}
    />
  );
}
