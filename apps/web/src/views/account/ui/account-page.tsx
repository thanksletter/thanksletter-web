'use client';

import { useDemoSession } from '@/entities/user';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import styles from './account.module.scss';
import { AccountContent } from './account-content';

export function AccountPage() {
  const ready = useClientReady();
  const session = useDemoSession();
  return (
    <AppShell mainClassName={styles.accountMain} topbar={<Topbar title="내 정보" />}>
      {ready && <AccountContent key={session?.userSeq ?? 'signed-out'} />}
    </AppShell>
  );
}
