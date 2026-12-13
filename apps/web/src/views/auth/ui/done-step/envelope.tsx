import { HeartIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';

export function Envelope() {
  return (
    <div className={styles.envelope}>
      <span className={styles.envelopeBack} />
      <span className={styles.envelopeCard}>
        <span className={cx(ui.brand, styles.envelopeBrand)}>
          Thanks<span className={ui.dot}>.</span>
        </span>
        <HeartIcon className={styles.envelopeHeart} />
      </span>
      <span className={styles.envelopeFront} />
      <span className={styles.envelopeFlap} />
    </div>
  );
}
