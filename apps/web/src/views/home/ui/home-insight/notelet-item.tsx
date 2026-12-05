import { classNames as cx } from '@thanksletter/utils';

import type { Notelet, NoteletSlot } from '../../model/notelets';
import styles from '../home-page.module.scss';

const slotClass: Record<NoteletSlot, string | undefined> = {
  1: styles.notelet1,
  2: styles.notelet2,
  3: styles.notelet3,
};

type NoteletItemProps = {
  notelet: Notelet;
};

export function NoteletItem({ notelet }: NoteletItemProps) {
  return (
    <li className={cx(styles.notelet, slotClass[notelet.slot])}>
      <span className={styles.noteletTo}>{notelet.to}</span>
      <span className={styles.noteletText}>{notelet.text}</span>
      <span className={styles.noteletHeart}>♥</span>
    </li>
  );
}
