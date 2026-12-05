import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../login.module.scss';
import { LoginFeed } from './login-feed';

export function LoginIntro() {
  return (
    <div className={styles.loginBody}>
      <span className={cx(ui.eyebrow, ui.rose)}>감사 편지</span>
      <h1 className={styles.loginTitle}>
        감사한 마음을
        <br />
        함께 전해요
      </h1>
      <p className={styles.loginSub}>늦기 전에 고마운 마음을 전해 볼까요?</p>
      <LoginFeed />
    </div>
  );
}
