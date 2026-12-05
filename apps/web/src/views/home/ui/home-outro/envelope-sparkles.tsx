import { classNames as cx } from '@thanksletter/utils';

import styles from '../home-page.module.scss';

export function EnvelopeSparkles() {
  return (
    <>
      <span className={cx(styles.sparkle, styles.sparkle1)} />
      <span className={cx(styles.sparkle, styles.sparkle2)} />
      <span className={cx(styles.sparkle, styles.sparkle3)} />
      <span className={cx(styles.sparkleDot, styles.sparkleDot1)} />
      <span className={cx(styles.sparkleDot, styles.sparkleDot2)} />
    </>
  );
}
