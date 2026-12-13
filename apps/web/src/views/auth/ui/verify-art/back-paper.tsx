import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';

export function BackPaper() {
  return (
    <div className={cx(styles.authPaper, styles.back)}>
      <div className={cx(styles.authLine, styles.short)} />
      <div className={styles.authLine} />
      <div className={styles.authLine} />
      <div className={cx(styles.authLine, styles.short)} />
    </div>
  );
}
