import { useProfile, useUserId } from '@/features/edit-profile';
import { useLogout } from '@/features/logout';

import type { AccountDialogName } from '../model/account-dialog';
import { useDialog } from '../model/use-dialog';
import styles from './account.module.scss';
import { AccountDialogs } from './account-dialogs/account-dialogs';
import { AccountProfile } from './account-profile/account-profile';
import { AccountFoot } from './account-sections/account-foot';
import { AccountIdSection } from './account-sections/account-id-section';
import { HelpSection } from './account-sections/help-section';
import { NotifySection } from './account-sections/notify-section';
import { PrivacySection } from './account-sections/privacy-section';
import { AccountStats } from './account-stats/account-stats';

export function AccountContent() {
  const dialog = useDialog<AccountDialogName>();
  const profile = useProfile();
  const account = useUserId();
  const { logout } = useLogout();
  return (
    <div className={styles.account}>
      <AccountProfile
        name={profile.name}
        status={profile.status}
        onEditName={() => dialog.open('name')}
        onEditStatus={() => dialog.open('status')}
      />
      <AccountStats />
      <AccountIdSection userId={account.userId} onEdit={() => dialog.open('id')} />
      <NotifySection />
      <PrivacySection />
      <HelpSection />
      <AccountFoot onLogout={() => dialog.open('logout')} />
      <AccountDialogs dialog={dialog} profile={profile} account={account} onLogout={logout} />
    </div>
  );
}
