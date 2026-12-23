import { Button } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { GUEST_NOTE_TEXT } from '@/features/send-letter';

import styles from '../write-page.module.scss';

type GuestResultRowProps = {
  label: string;
  value: string;
  copyLabel: string;
  singleLine?: boolean;
  onCopy: () => void;
};

export function GuestResultRow({
  label,
  value,
  copyLabel,
  singleLine,
  onCopy,
}: GuestResultRowProps) {
  return (
    <div className={styles.guestRow}>
      <div className={styles.guestText}>
        <span className={styles.guestLabel}>{label}</span>
        <p className={cx(styles.guestValue, singleLine && styles.guestLink)}>{value}</p>
      </div>
      <Button size="small" variant="ghost" aria-label={copyLabel} onClick={onCopy}>
        {GUEST_NOTE_TEXT.copy}
      </Button>
    </div>
  );
}
