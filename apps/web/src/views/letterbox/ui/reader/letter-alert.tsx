import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { type ReaderAlert } from '../../model/reader-view';
import styles from '../letterbox.module.scss';

type LetterAlertProps = { kind: ReaderAlert['kind']; alert: ReaderAlert | null };

export function LetterAlert({ kind, alert }: LetterAlertProps) {
  const shown = alert?.kind === kind;
  return (
    <p
      className={cx(ui.alert, kind === 'info' && ui.info, styles.inboxLetterAlert)}
      hidden={!shown}
    >
      {shown ? alert.text : ''}
    </p>
  );
}
