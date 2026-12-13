import { classNames as cx } from '@thanksletter/utils';

import { ways } from '../../model/ways';
import styles from '../home-page.module.scss';
import { SectionHead } from '../section-head';
import { WayCard } from './way-card';

export function HomeWays() {
  return (
    <section className={cx(styles.section, styles.ways)}>
      <div className={styles.inner}>
        <SectionHead
          label="Thanks"
          title="이렇게 고마움을 전해 봐요"
          lead="한 사람에게 건네는 고마움도, 여럿이 함께 나누는 고마움도."
        />
        <div className={styles.wayGrid}>
          {ways.map((way) => (
            <WayCard key={way.chip} way={way} />
          ))}
        </div>
      </div>
    </section>
  );
}
