import { useMutation } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';

import { reportPostIt, type ReportReason, type RollingNote } from '@/entities/rolling-paper';
import { blockNoteAuthor } from '@/features/block-user';
import { useReport } from '@/features/report';

import { visibleNotes } from './paper-access';
import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type ReportDeps = {
  state: PaperState;
  dialogs: Dialogs;
  detail: RollingNote | null;
  notify: (text: string) => void;
};

export function useNoteReport({ state, dialogs, detail, notify }: ReportDeps) {
  const report = useReport();
  const sendReport = useMutation({
    mutationFn: ({ note, reason }: { note: RollingNote; reason: ReportReason }) =>
      reportPostIt(note.id, reason),
  });

  function openReport() {
    report.clear();
    dialogs.openDialog('report');
  }

  async function confirmReport() {
    if (!detail) return;
    try {
      await sendReport.mutateAsync({
        note: detail,
        reason: report.reason.toUpperCase() as ReportReason,
      });
    } catch (error) {
      notify(readErrorMessage(error));
      return;
    }
    dialogs.closeDialog('report');
    notify(report.submit());
  }

  function confirmBlock() {
    if (!detail) return;
    const message = blockNoteAuthor(detail.author);
    state.refresh();
    dialogs.closeDialog('block');
    state.select(null);
    state.syncOverlays(visibleNotes(state.paper, state.access.owner));
    notify(message);
  }

  return {
    reason: report.reason,
    setReason: report.setReason,
    openReport,
    confirmReport: () => void confirmReport(),
    openBlock: () => dialogs.openDialog('block'),
    confirmBlock,
  };
}
