import { classNames as cx } from '@thanksletter/utils';

import type { ChangeSideData } from '../../model/changes';
import styles from '../about-page.module.scss';

const positionClass = {
  before: styles.aboutChangeBefore,
  after: styles.aboutChangeAfter,
};

type ChangeSideProps = {
  side: ChangeSideData;
  position: keyof typeof positionClass;
};

export function ChangeSide({ side, position }: ChangeSideProps) {
  if ('quote' in side) {
    return (
      <span className={cx(positionClass[position], styles.aboutChangeQuote)}>{side.quote}</span>
    );
  }
  return (
    <span className={positionClass[position]}>
      <img className={styles.aboutChangeImg} src={side.image} alt="" width="160" height="124" />
    </span>
  );
}
