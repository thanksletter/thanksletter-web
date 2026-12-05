import { classNames as cx } from '@thanksletter/utils';

import styles from '../home-page.module.scss';

export function ReadScreen() {
  return (
    <>
      <p className={styles.screenTitle}>지민 님의 편지</p>
      <div className={cx(styles.paper, styles.paperWhite)}>
        <p className={styles.paperTo}>채원에게</p>
        <p className={styles.paperText}>
          봄에 이사할 때 퇴근하고 바로 와서 짐 같이 싸 줘서 정말 고마웠어. 다음엔 내가 맛있는 거
          살게!
        </p>
        <span className={styles.paperHeart}>♥</span>
      </div>
      <span className={styles.screenBtn}>답장 쓰기</span>
    </>
  );
}
