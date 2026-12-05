import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../letter-page.module.scss';

type NoticeAlertProps = { message: string };

export function NoticeAlert({ message }: NoticeAlertProps) {
  return (
    <p className={cx(ui.alert, ui.info, styles.giftAlert)} role="status" hidden={!message}>
      {message}
    </p>
  );
}
