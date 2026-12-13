import { classNames as cx } from '@thanksletter/utils';
import { useState } from 'react';

import { AppealDialog, useAppealSuspension } from '@/features/appeal-suspension';
import { useLogout } from '@/features/logout';

import { useUserName } from '../../model/use-user-name';
import styles from '../account.module.scss';
import { LeaveSection } from '../shared/leave-section';
import { AppealStatus } from './appeal-status';
import { SuspendActions } from './suspend-actions';
import { SuspendHead } from './suspend-head';
import { SuspendInfo } from './suspend-info';
import { SuspendLimits } from './suspend-limits';
import { SuspendSteps } from './suspend-steps';

export function SuspendedContent() {
  const name = useUserName();
  const { suspension, appeal, submitAppeal } = useAppealSuspension();
  const { logoutAndForget } = useLogout();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={cx(styles.account, styles.leave)}>
        <SuspendHead name={name} />
        <SuspendInfo suspension={suspension} />
        <LeaveSection title="정지 중에는 이용할 수 없어요">
          <SuspendLimits />
        </LeaveSection>
        <LeaveSection title="반복해서 위반하면 정지 기간이 늘어나요">
          <SuspendSteps level={suspension.level} />
        </LeaveSection>
        <LeaveSection title="정지 결과에 동의하지 않나요?">
          <AppealStatus appeal={appeal} />
        </LeaveSection>
        <SuspendActions
          appealed={Boolean(appeal)}
          onAppeal={() => setOpen(true)}
          onLogout={logoutAndForget}
        />
      </div>
      <AppealDialog open={open} onSubmit={submitAppeal} onClose={() => setOpen(false)} />
    </>
  );
}
