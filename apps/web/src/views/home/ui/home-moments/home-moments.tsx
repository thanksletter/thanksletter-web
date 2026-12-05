import { classNames as cx } from '@thanksletter/utils';

import { moments } from '../../model/moments';
import styles from '../home-page.module.scss';
import { SectionHead } from '../section-head';
import { MomentCard } from './moment-card';

export function HomeMoments() {
  return (
    <section className={cx(styles.section, styles.moments)}>
      <div className={styles.inner}>
        <SectionHead
          label="Moments"
          title="감사한 순간은 항상 우리 곁에 있었어요"
          lead="하지만 고맙다는 말은 자꾸 다음으로 미루게 돼요."
        />
        <ul className={styles.momentGrid}>
          {moments.map((moment) => (
            <MomentCard key={moment.icon} moment={moment} />
          ))}
        </ul>
      </div>
    </section>
  );
}
