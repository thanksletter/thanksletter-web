import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './create-dialog.module.scss';

export function CreateIntro() {
  return (
    <p className={cx(ui.sheetBody, styles.paperSheetBody)}>
      함께할 친구들만 보고 포스트잇을 붙일 수 있어요.
    </p>
  );
}
