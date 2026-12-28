import { GoogleMarkIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../login.module.scss';

type GoogleStartButtonProps = { onStart: () => void };

export function GoogleStartButton({ onStart }: GoogleStartButtonProps) {
  return (
    <button className={cx(ui.btn, styles.btn, ui.block, ui.google)} type="button" onClick={onStart}>
      <GoogleMarkIcon className={ui.btnMark} />
      Google로 시작하기
    </button>
  );
}
