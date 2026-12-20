'use client';

import { RequestDialog } from '@/features/answer-friend-request';
import { MemoDialog } from '@/features/edit-friend-memo';
import { UnfriendDialog } from '@/features/unfriend';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { FriendsContext } from '../model/friends-context';
import { useFriendsPage } from '../model/use-friends-page';
import { Notice } from './common/notice';
import { FriendAddDialog } from './friend-add-dialog/friend-add-dialog';
import styles from './friends-page.module.scss';
import { FriendsPanel } from './friends-panel/friends-panel';
import { FriendsPending } from './friends-panel/friends-pending';
import { RequestsAllPanel } from './requests/requests-all-panel';

export function FriendsPage() {
  const page = useFriendsPage();
  const { data, requestsView, detail, unfriend } = page;
  return (
    <AppShell mainClassName={styles.peopleMain} topbar={<Topbar title="친구" back={routes.home} />}>
      <FriendsContext value={page.api}>
        <div className={styles.people} data-view={requestsView.view ?? undefined}>
          <div className={styles.peopleHead}>
            <h1 className={styles.peopleTitle}>친구</h1>
          </div>
          <Notice text={page.notice} className={styles.peopleNotice} />
          {data ? (
            <FriendsPanel data={data} onAdd={page.add.show} onShowAll={requestsView.open} />
          ) : (
            <FriendsPending failed={page.failed} onRetry={page.retry} />
          )}
          <RequestsAllPanel requests={data?.requests ?? []} onBack={requestsView.close} />
        </div>
      </FriendsContext>
      <FriendAddDialog add={page.add} />
      <UnfriendDialog
        open={unfriend.open}
        name={unfriend.name}
        onClose={unfriend.close}
        onConfirm={unfriend.confirm}
      />
      <RequestDialog
        open={detail.open}
        request={detail.request}
        onClose={detail.close}
        onDecide={page.decide}
      />
      <MemoDialog memo={page.memo} />
    </AppShell>
  );
}
