import { classNames as cx } from '@thanksletter/utils';

import type { Moment } from '../../model/moments';
import styles from '../home-page.module.scss';
import { Lines } from '../lines';
import { MomentIcon } from './moment-icon';
import { MomentWhen } from './moment-when';

type MomentCardProps = {
  moment: Moment;
};

export function MomentCard({ moment }: MomentCardProps) {
  return (
    <li className={cx(styles.moment, styles.reveal)} data-reveal>
      <MomentIcon name={moment.icon} />
      <MomentWhen phrases={moment.when} />
      <h3 className={styles.momentTitle}>{moment.title}</h3>
      <p className={styles.momentBody}>
        <Lines lines={moment.body} />
      </p>
      <p className={styles.momentFoot}>{moment.foot}</p>
    </li>
  );
}
