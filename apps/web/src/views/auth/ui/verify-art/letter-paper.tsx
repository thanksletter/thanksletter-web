import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';

export function LetterPaper() {
  return (
    <div className={cx(styles.authPaper, styles.front)}>
      <p className={styles.authPaperDate}>2026년 12월 24일</p>
      <p className={styles.authPaperTo}>채원에게</p>
      <p className={styles.authPaperText}>
        봄에 이사할 때 퇴근하고 바로 와서 짐 같이 싸 줘서 고마워. 혼자였으면 그날 안에 절대 못
        끝냈을 거야.
      </p>
      <p className={styles.authPaperSign}>지민 드림</p>
    </div>
  );
}
