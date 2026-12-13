'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import styles from './account.module.scss';
import { SuspendedContent } from './suspended/suspended-content';

export function SuspendedPage() {
  const ready = useClientReady();
  return (
    <AppShell
      mainClassName={styles.accountMain}
      topbar={<Topbar title="이용 정지 안내" hideBack />}
    >
      {ready && <SuspendedContent />}
    </AppShell>
  );
}
