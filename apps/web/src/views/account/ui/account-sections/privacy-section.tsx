import { useEffect, useState } from 'react';

import { syncBlocked } from '@/entities/friend';
import { usePrivacy } from '@/features/edit-privacy';
import { routes } from '@/shared/config/routes';

import { PRIVACY_ROWS } from '../../model/privacy-rows';
import { AccountLinkRow } from './account-link-row';
import { AccountSection } from './account-section';
import { NotifyRow } from './notify-row';

export function PrivacySection() {
  const { ready, isEnabled, toggle } = usePrivacy();
  const [blockedCount, setBlockedCount] = useState<number>();

  useEffect(() => {
    syncBlocked().then(
      (people) => setBlockedCount(people.length),
      () => undefined,
    );
  }, []);

  return (
    <AccountSection id="privacy" title="개인정보 및 보안">
      {PRIVACY_ROWS.map((row) => (
        <NotifyRow
          key={row.key}
          row={row}
          checked={isEnabled(row.key)}
          disabled={!ready}
          onChange={(enabled) => void toggle(row.key, enabled)}
        />
      ))}
      <AccountLinkRow
        href={routes.accountBlocked}
        label="차단 관리"
        side={blockedCount === undefined ? undefined : `${blockedCount}명`}
      />
    </AccountSection>
  );
}
