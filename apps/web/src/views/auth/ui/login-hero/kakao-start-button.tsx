import { KakaoMarkIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../login.module.scss';

type KakaoStartButtonProps = { onStart: () => void };

export function KakaoStartButton({ onStart }: KakaoStartButtonProps) {
  return (
    <div className={cx(ui.dock, styles.dock, styles.loginDock)}>
      <button
        className={cx(ui.btn, styles.btn, ui.block, ui.kakao)}
        type="button"
        onClick={onStart}
      >
        <KakaoMarkIcon className={ui.btnMark} />
        카카오로 시작하기
      </button>
    </div>
  );
}
