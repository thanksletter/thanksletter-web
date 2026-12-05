import type { ReactNode } from 'react';

import styles from '../letter-page.module.scss';
import { GiftBrand } from './gift-brand';

type GiftBarProps = { menu?: ReactNode };

export function GiftBar({ menu }: GiftBarProps) {
  return (
    <div className={styles.giftBarTop}>
      <GiftBrand />
      {menu}
    </div>
  );
}
