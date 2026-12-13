import { Switch } from '@thanksletter/ui';

import type { NotifyRow as NotifyRowData } from '../../model/notify-rows';
import styles from '../account.module.scss';

type NotifyRowProps = {
  row: NotifyRowData;
  checked: boolean;
  onChange: (enabled: boolean) => void;
};

export function NotifyRow({ row, checked, onChange }: NotifyRowProps) {
  const labelId = `notify-${row.key}-label`;
  const subId = `notify-${row.key}-sub`;
  return (
    <div className={styles.accountRow}>
      <span className={styles.accountRowText}>
        <span className={styles.accountRowLabel} id={labelId}>
          {row.label}
        </span>
        <span className={styles.accountRowSub} id={subId}>
          {row.sub}
        </span>
      </span>
      <Switch
        className={styles.accountSwitch}
        checked={checked}
        onCheckedChange={onChange}
        aria-labelledby={labelId}
        aria-describedby={subId}
        data-key={row.key}
      />
    </div>
  );
}
