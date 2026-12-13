import { classNames as cx } from '@thanksletter/utils';

import { feats } from '../../model/feats';
import styles from '../home-page.module.scss';
import { SectionHead } from '../section-head';
import { FeatItem } from './feat-item';
import { RollingBoard } from './rolling-board';

export function HomeRolling() {
  return (
    <section className={cx(styles.section, styles.rolling)}>
      <div className={styles.inner}>
        <SectionHead
          label="Rolling Paper"
          title="함께 고마움을 전할 수도 있어요"
          lead={
            <>
              떠나는 동료, 정든 선생님, 생일을 맞은 친구에게.
              <br />
              여럿의 마음을 한 장에 모아 전해요.
            </>
          }
        />
        <RollingBoard />
        <ul className={styles.feats}>
          {feats.map((feat) => (
            <FeatItem key={feat.title} feat={feat} />
          ))}
        </ul>
      </div>
    </section>
  );
}
