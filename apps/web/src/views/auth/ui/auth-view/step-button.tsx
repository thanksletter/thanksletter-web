import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../auth.module.scss';

type StepButtonProps = {
  disabled?: boolean;
  hidden?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function StepButton({ disabled, hidden, onClick, children }: StepButtonProps) {
  return (
    <button
      className={cx(ui.btn, styles.btn, ui.block, ui.primary)}
      type="button"
      disabled={disabled}
      hidden={hidden}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
