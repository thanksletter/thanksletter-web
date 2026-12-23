'use client';

import { DeleteGuestNoteDialog } from '@/features/delete-guest-note';
import { ReportDialog } from '@/features/report';

import { useLetterboxContext } from '../../model/letterbox-context';
import { GuestLinkDialog } from './guest-link-dialog';
import { ItemConfirmDialog } from './item-confirm-dialog';

export function LetterboxDialogs() {
  const { dialogs, guestLink } = useLetterboxContext();
  return (
    <>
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
      <ItemConfirmDialog />
      <GuestLinkDialog />
      <DeleteGuestNoteDialog {...guestLink.deleteDialog} />
    </>
  );
}
