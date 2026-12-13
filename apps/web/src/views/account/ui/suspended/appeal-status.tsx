import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Suspension } from '@/entities/user';

import { monthDay } from '../../model/suspension';
import styles from '../account.module.scss';
import { LeaveNotes } from '../shared/leave-notes';

const APPEAL_NOTES = [
  '이의 신청은 정지 1건당 한 번만 할 수 있어요.',
  '신청 내용을 검토해 7일 안에 결과를 알려 드려요.',
];

type AppealStatusProps = { appeal: Suspension['appeal'] };

export function AppealStatus({ appeal }: AppealStatusProps) {
  return (
    <>
      <div data-ref="appeal-ready" hidden={Boolean(appeal)}>
        <LeaveNotes notes={APPEAL_NOTES} />
      </div>
      <div
        className={cx(ui.notice, styles.suspendAppealed)}
        data-ref="appeal-done"
        hidden={!appeal}
      >
        <strong className={ui.noticeTitle}>이의 신청을 접수했어요</strong>
        <span>{appeal ? monthDay(appeal.submittedAt) : ''}</span>에 접수했어요. 7일 안에 결과를 알려
        드려요.
      </div>
    </>
  );
}
