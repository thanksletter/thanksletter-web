'use client';

import { Button, Dock } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import { useState } from 'react';

import { LeaveDialog, useLeaveAccount } from '@/features/leave-account';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useUserName } from '../model/use-user-name';
import styles from './account.module.scss';
import { LeaveLoseList } from './leave/leave-lose-list';
import { LeaveNotes } from './shared/leave-notes';
import { LeaveSection } from './shared/leave-section';
import { LeaveTitle } from './shared/leave-title';

const LEAVE_NOTES = [
  '보낸 편지는 받은 사람의 편지함에 보낸 날부터 3년 동안 남아요.',
  '비회원에게 보낸 편지 링크는 보낸 날부터 30일 동안 열 수 있어요.',
  '내가 만든 롤링 페이퍼와 포스트잇은 탈퇴해도 삭제되지 않고 남아요. 남기고 싶지 않은 포스트잇은 탈퇴 전에 삭제해 주세요.',
  '같은 카카오 계정으로 다시 가입해도 이전 기록은 볼 수 없어요.',
];

export function LeavePage() {
  const name = useUserName();
  const leaveService = useLeaveAccount();
  const [open, setOpen] = useState(false);
  return (
    <AppShell
      mainClassName={styles.accountMain}
      topbar={<Topbar title="탈퇴" back={routes.account} />}
    >
      <div className={cx(styles.account, styles.leave)}>
        <LeaveTitle>
          <b>{name}</b>님,
          <br />
          정말 떠나시나요?
        </LeaveTitle>
        <LeaveSection title="탈퇴하면 더 이상 볼 수 없어요">
          <LeaveLoseList />
        </LeaveSection>
        <LeaveSection title="탈퇴 전에 꼭 확인해 주세요">
          <LeaveNotes notes={LEAVE_NOTES} />
        </LeaveSection>
        <Dock className={styles.leaveDock}>
          <Button variant="ghost" block onClick={() => setOpen(true)}>
            탈퇴하기
          </Button>
        </Dock>
      </div>
      <LeaveDialog
        name={name}
        open={open}
        onConfirm={leaveService}
        onClose={() => setOpen(false)}
      />
    </AppShell>
  );
}
