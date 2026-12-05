'use client';

import { AppShell } from '@/widgets/app-shell';

import { useInvite } from '../../model/use-invite';
import { InviteCard } from './invite-card';
import styles from './invite-page.module.scss';

export function InviteView() {
  const invite = useInvite();
  const { view } = invite;
  return (
    <AppShell mainClassName={styles.inviteMain}>
      {invite.ready && view && (
        <section className={styles.invite} data-state={view.state}>
          <p className={styles.invitePreview} hidden={!invite.preview || view.state === 'invalid'}>
            친구가 링크를 열면 이렇게 보여요
          </p>
          <InviteCard invite={invite} title={view.title} body={view.body} />
        </section>
      )}
    </AppShell>
  );
}
