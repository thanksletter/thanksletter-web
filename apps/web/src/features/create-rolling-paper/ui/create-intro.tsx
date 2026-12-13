import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from './create-dialog.module.scss';

export function CreateIntro() {
  return (
    <>
      <p className={cx(ui.sheetBody, styles.paperSheetBody, styles.paperCreateSolo)}>
        링크를 받은 누구나 내게 포스트잇을 붙일 수 있어요.
      </p>
      <p className={cx(ui.sheetBody, styles.paperSheetBody, styles.paperCreateGroup)}>
        함께할 친구들만 보고 포스트잇을 붙일 수 있어요.
      </p>
      <p className={styles.paperCreateExists}>
        내 롤링 페이퍼는 하나만 만들 수 있어요. 목록에서 내 롤링 페이퍼를 열어 주세요.
      </p>
    </>
  );
}
