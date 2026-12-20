import { useEffect, useState } from 'react';

import { syncBlocked } from '@/entities/friend';
import { routes } from '@/shared/config/routes';

import { AccountLinkRow } from './account-link-row';
import { AccountSection } from './account-section';

export function PrivacySection() {
  const [blockedCount, setBlockedCount] = useState<number>();

  useEffect(() => {
    syncBlocked().then(
      (people) => setBlockedCount(people.length),
      () => undefined,
    );
  }, []);

  return (
    <AccountSection id="privacy" title="개인정보 및 보안">
      <AccountLinkRow
        href={routes.accountBlocked}
        label="차단 관리"
        side={blockedCount === undefined ? undefined : `${blockedCount}명`}
      />
    </AccountSection>
  );
}
