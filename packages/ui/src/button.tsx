import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef } from 'react';

import styles from './ui.module.scss';

export type ButtonVariant = 'primary' | 'ghost' | 'danger' | 'kakao' | 'light';
export type ButtonSize = 'large' | 'medium' | 'small';

export type ButtonStyle = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  round?: boolean;
  block?: boolean;
};

export function buttonClass({ variant = 'primary', size = 'large', round, block }: ButtonStyle) {
  return classNames(
    styles.btn,
    styles[variant],
    size !== 'large' && styles[size],
    round && styles.round,
    block && styles.block,
  );
}

type ButtonProps = ComponentPropsWithRef<'button'> & ButtonStyle;

export function Button({
  className,
  variant,
  size,
  round,
  block,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={classNames(buttonClass({ variant, size, round, block }), className)}
    />
  );
}
