import { classNames as cx } from '@thanksletter/utils';
import { type ReactNode } from 'react';

import styles from '../letterbox.module.scss';

type MenuItemProps = {
  className?: string;
  hidden?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function MenuItem({ className, hidden, onClick, children }: MenuItemProps) {
  return (
    <button
      className={cx(styles.giftMenuItem, className)}
      type="button"
      role="menuitem"
      hidden={hidden}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
