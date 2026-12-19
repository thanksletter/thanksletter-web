'use client';

import { ReportDialog } from '@/features/report';

import { useLetterboxContext } from '../../model/letterbox-context';

export function LetterboxDialogs() {
  const { dialogs } = useLetterboxContext();
  return (
    <ReportDialog
      open={dialogs.open === 'report'}
      reason={dialogs.reason}
      onReason={dialogs.setReason}
      onClose={dialogs.close}
      onConfirm={dialogs.confirmReport}
      detail={{ value: dialogs.reportDetail, onChange: dialogs.setReportDetail }}
      submitting={dialogs.reporting}
      error={dialogs.reportError}
      dataName="report"
    />
  );
}
