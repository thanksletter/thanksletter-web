'use client';

import { BlockDialog } from '@/features/block-user';
import { ReportDialog } from '@/features/report';
import { StopDialog } from '@/features/stop-sharing';

import { useLetterboxContext } from '../../model/letterbox-context';

export function LetterboxDialogs() {
  const { dialogs } = useLetterboxContext();
  return (
    <>
      <StopDialog
        open={dialogs.open === 'stop'}
        name={dialogs.stopName}
        onClose={dialogs.close}
        onConfirm={dialogs.confirmStop}
      />
      <BlockDialog
        open={dialogs.open === 'block'}
        name={dialogs.blockName}
        onClose={dialogs.close}
        onConfirm={dialogs.confirmBlock}
        dataName="block"
      />
      <ReportDialog
        open={dialogs.open === 'report'}
        reason={dialogs.reason}
        onReason={dialogs.setReason}
        onClose={dialogs.close}
        onConfirm={dialogs.confirmReport}
        detail={{ value: dialogs.reportDetail, onChange: dialogs.setReportDetail }}
        submitting={dialogs.reporting}
        dataName="report"
      />
    </>
  );
}
