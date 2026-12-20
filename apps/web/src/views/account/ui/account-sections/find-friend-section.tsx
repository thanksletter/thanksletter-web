'use client';

import { UidSearchDialogs, UidSearchForm, useUidSearch } from '@/features/send-friend-request';

import styles from '../account.module.scss';
import { AccountSection } from './account-section';

type FindFriendSectionProps = { uid?: string };

export function FindFriendSection({ uid }: FindFriendSectionProps) {
  const search = useUidSearch(uid);
  return (
    <AccountSection id="find-friend" title="친구 찾기">
      <UidSearchForm
        search={search}
        className={styles.accountFindForm}
        labelClassName={styles.accountFindLabel}
        inputId="account-uid-input"
      />
      <UidSearchDialogs search={search} />
    </AccountSection>
  );
}
