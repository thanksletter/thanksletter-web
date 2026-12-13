import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../letter-page.module.scss';

type GiftMenuItemProps = {
  hidden: boolean;
  danger?: boolean;
  onSelect: () => void;
  children: ReactNode;
};

export function GiftMenuItem({ hidden, danger, onSelect, children }: GiftMenuItemProps) {
  return (
    <button
      className={cx(styles.giftMenuItem, danger && styles.danger)}
      type="button"
      role="menuitem"
      hidden={hidden}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}
