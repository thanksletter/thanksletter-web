import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../login.module.scss';
import { GoogleStartButton } from './google-start-button';
import { KakaoStartButton } from './kakao-start-button';

type LoginActionsProps = { onStartKakao: () => void; onStartGoogle: () => void };

export function LoginActions({ onStartKakao, onStartGoogle }: LoginActionsProps) {
  return (
    <div className={cx(ui.dock, styles.dock, styles.loginDock)}>
      <KakaoStartButton onStart={onStartKakao} />
      <GoogleStartButton onStart={onStartGoogle} />
    </div>
  );
}
