'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import styles from './account.module.scss';
import { AccountContent } from './account-content';

export function AccountPage() {
  const ready = useClientReady();
  return (
    <AppShell mainClassName={styles.accountMain} topbar={<Topbar title="내 정보" />}>
      {ready && <AccountContent />}
    </AppShell>
  );
}
