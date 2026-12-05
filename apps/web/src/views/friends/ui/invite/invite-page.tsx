import { Suspense } from 'react';

import { AppShell } from '@/widgets/app-shell';

import styles from './invite-page.module.scss';
import { InviteView } from './invite-view';

export function InviteFriendPage() {
  return (
    <Suspense fallback={<AppShell mainClassName={styles.inviteMain}>{null}</AppShell>}>
      <InviteView />
    </Suspense>
  );
}
