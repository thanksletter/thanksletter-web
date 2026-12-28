import { NoteIcon } from '@thanksletter/ui';

import styles from './terms-consent.module.scss';

export function TermsIntro() {
  return (
    <div className={styles.termsIntro}>
      <span className={styles.termsMark} aria-hidden="true">
        <NoteIcon className={styles.termsMarkIcon} />
      </span>
      <h1 className={styles.termsTitle}>
        시작하기 전에
        <br />
        약관에 동의해 주세요
      </h1>
      <p className={styles.termsSub}>
        로그인은 끝났어요.
        <br />
        아래 내용을 확인하고 동의하면 바로 사용할 수 있어요.
      </p>
    </div>
  );
}
