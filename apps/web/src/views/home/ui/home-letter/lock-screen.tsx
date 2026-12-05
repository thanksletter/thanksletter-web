import { classNames as cx } from '@thanksletter/utils';

import styles from '../home-page.module.scss';

export function LockScreen() {
  return (
    <>
      <p className={styles.lockTime}>오후 6:40</p>
      <div className={styles.notice}>
        <span className={styles.noticeIcon}>♥</span>
        <span className={styles.noticeText}>
          <span className={styles.noticeFrom}>Thanks Letter</span>지민 님의 편지가 도착했어요
        </span>
      </div>
      <img
        className={cx(styles.lockPlane, styles.planeFloat)}
        src="/images/mascot/plane-happy.svg"
        alt=""
        width={120}
        height={93}
        loading="lazy"
      />
    </>
  );
}
