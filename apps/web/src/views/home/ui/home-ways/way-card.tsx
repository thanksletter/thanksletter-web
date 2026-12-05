import { classNames as cx } from '@thanksletter/utils';

import type { Way } from '../../model/ways';
import styles from '../home-page.module.scss';
import { Lines } from '../lines';
import { WayChips } from './way-chips';
import { WayItem } from './way-item';
import { WayPhone } from './way-phone';

type WayCardProps = {
  way: Way;
};

export function WayCard({ way }: WayCardProps) {
  return (
    <article className={cx(styles.way, styles.reveal)} data-reveal>
      <div className={styles.wayCopy}>
        <WayChips chip={way.chip} ratio={way.ratio} />
        <h3 className={styles.wayTitle}>
          <Lines lines={way.title} />
        </h3>
        <p className={styles.wayBody}>
          <Lines lines={way.body} />
        </p>
        <ul className={styles.wayList}>
          {way.items.map((item) => (
            <WayItem key={item} text={item} />
          ))}
        </ul>
      </div>
      <WayPhone screen={way.screen} />
    </article>
  );
}
