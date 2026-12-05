import { type RollingNote } from '@/entities/rolling-paper';
import { blockNoteAuthor } from '@/features/block-user';
import { useReport } from '@/features/report';

import { paperAccess, visibleNotes } from './paper-access';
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

  function openReport() {
    report.clear();
    dialogs.openDialog('report');
  }

  function confirmReport() {
    dialogs.closeDialog('report');
    notify(report.submit());
  }

  function confirmBlock() {
    if (!detail) return;
    const message = blockNoteAuthor(detail.author);
    state.refresh();
    dialogs.closeDialog('block');
    state.select(null);
    state.syncOverlays(visibleNotes(state.paper, paperAccess(state.owner).owner));
    notify(message);
  }

  return {
    reason: report.reason,
    setReason: report.setReason,
    openReport,
    confirmReport,
    openBlock: () => dialogs.openDialog('block'),
    confirmBlock,
  };
}
