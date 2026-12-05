import { classNames as cx } from '@thanksletter/utils';

import type { TmiCardData } from '../../model/tmi';
import styles from '../about-page.module.scss';
import { tmiToneClass } from './tmi-tone-class';

type TmiCardProps = {
  card: TmiCardData;
};

export function TmiCard({ card }: TmiCardProps) {
  return (
    <li className={cx(styles.aboutTmiCard, tmiToneClass[card.tone])}>
      <p className={styles.aboutTmiCardTitle}>{card.title}</p>
      <p className={styles.aboutTmiCardText}>{card.text}</p>
    </li>
  );
}
