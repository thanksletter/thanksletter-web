import { ExpandIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../rolling.module.scss';

type WideButtonProps = { wide: boolean; onClick: () => void };

export function WideButton({ wide, onClick }: WideButtonProps) {
  return (
    <button className={cx(styles.paperIconBtn, styles.paperWide)} type="button" onClick={onClick}>
      <ExpandIcon className={styles.paperIcon} />
      <span className={ui.visuallyHidden}>{wide ? '앱 화면으로' : '크게 보기'}</span>
    </button>
  );
}
