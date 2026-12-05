import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../rolling.module.scss';

type OptionButtonProps = {
  checked: boolean;
  onClick: () => void;
  label?: string;
  size?: string;
  children: ReactNode;
};

export function OptionButton({ checked, onClick, label, size, children }: OptionButtonProps) {
  return (
    <button
      className={cx(styles.paperOption, size && styles.paperOptionSize)}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={label}
      data-size={size}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
