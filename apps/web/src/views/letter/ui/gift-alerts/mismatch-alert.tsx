import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../letter-page.module.scss';

type MismatchAlertProps = { visible: boolean };

export function MismatchAlert({ visible }: MismatchAlertProps) {
  return (
    <div className={cx(ui.alert, styles.giftAlert)} hidden={!visible}>
      내게 온 편지가 아니에요
    </div>
  );
}
