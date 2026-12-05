import { useNotify } from '@/features/edit-notification';

import { NOTIFY_ROWS } from '../../model/notify-rows';
import { AccountSection } from './account-section';
import { NotifyRow } from './notify-row';

export function NotifySection() {
  const { notify, toggle } = useNotify();
  return (
    <AccountSection id="notify" title="알림">
      {NOTIFY_ROWS.map((row) => (
        <NotifyRow
          key={row.key}
          row={row}
          checked={notify[row.key]}
          onChange={(enabled) => toggle(row.key, enabled)}
        />
      ))}
    </AccountSection>
  );
}
