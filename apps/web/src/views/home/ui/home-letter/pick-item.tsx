import { classNames as cx } from '@thanksletter/utils';

import type { Pick } from '../../model/picks';
import styles from '../home-page.module.scss';
import { toneClass } from '../tone-class';

type PickItemProps = {
  pick: Pick;
};

export function PickItem({ pick }: PickItemProps) {
  return (
    <li className={styles.pick}>
      <span className={cx(styles.pickAvatar, toneClass[pick.tone])}>{pick.initial}</span>
      <span className={styles.pickName}>{pick.name}</span>
      <span className={cx(styles.pickCheck, pick.on && styles.pickOn)} />
    </li>
  );
}
