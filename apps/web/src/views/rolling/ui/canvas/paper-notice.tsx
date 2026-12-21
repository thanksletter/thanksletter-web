import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function PaperNotice() {
  const { notice } = useRollingContext();
  return (
    <p className={cx(ui.alert, ui.info, styles.paperNotice)} role="status" hidden={!notice.text}>
      <span className={styles.paperNoticeText}>{notice.text}</span>
      {notice.detail && <span className={styles.paperNoticeDetail}>{notice.detail}</span>}
    </p>
  );
}
