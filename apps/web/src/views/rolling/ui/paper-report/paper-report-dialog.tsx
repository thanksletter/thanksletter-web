import { ReportDialog } from '@/features/report';

import { useRollingContext } from '../../model/rolling-context';

export function PaperReportDialog() {
  const { dialogs, actions } = useRollingContext();
  return (
    <ReportDialog
      open={dialogs.dialog === 'report'}
      reason={actions.reason}
      onReason={actions.setReason}
      onClose={() => dialogs.closeDialog('report')}
      onConfirm={actions.confirmReport}
      title="이 포스트잇을 신고할까요?"
      titleId="paper-report-title"
      inputName="paper-reason"
    />
  );
}
