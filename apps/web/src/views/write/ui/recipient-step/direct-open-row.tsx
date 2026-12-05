import { PencilLineIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../write-page.module.scss';

type DirectOpenRowProps = { onClick: () => void };

export function DirectOpenRow({ onClick }: DirectOpenRowProps) {
  return (
    <button className={cx(ui.addRow, styles.addRow)} type="button" onClick={onClick}>
      <span className={ui.addRowMark}>
        <PencilLineIcon />
      </span>
      ID로 찾기
    </button>
  );
}
