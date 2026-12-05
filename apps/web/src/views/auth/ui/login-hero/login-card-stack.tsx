import { HeartIcon } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../login.module.scss';

export function LoginCardStack() {
  return (
    <div className={styles.loginStack} aria-hidden="true">
      <span className={cx(styles.loginCard, styles.loginCardBack)} />
      <span className={cx(styles.loginCard, styles.loginCardMid)} />
      <span className={cx(styles.loginCard, styles.loginCardFront)}>
        <span className={styles.loginCardTo}>채원에게</span>
        <span className={styles.loginCardLine} />
        <span className={styles.loginCardLine} />
        <span className={cx(styles.loginCardLine, styles.loginCardLineShort)} />
        <HeartIcon className={styles.loginCardHeart} />
        <span className={styles.loginCardSign}>지민 드림</span>
      </span>
    </div>
  );
}
