import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';

import { noteKeys } from '@/entities/letter';
import {
  reportPostIt,
  type ReportReason,
  type RollingNote,
  setPaperNotes,
} from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';
import { blockNoteAuthor } from '@/features/block-user';
import { useReport } from '@/features/report';

import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type ReportDeps = {
  state: PaperState;
  dialogs: Dialogs;
  detail: RollingNote | null;
  notify: (text: string) => void;
};

export function useNoteReport({ state, dialogs, detail, notify }: ReportDeps) {
  const queryClient = useQueryClient();
  const report = useReport();
  const sendReport = useMutation({
    mutationFn: ({ note, reason }: { note: RollingNote; reason: ReportReason }) =>
      reportPostIt(note.id, reason),
  });

  const block = useMutation({
    mutationFn: ({ userSeq, name }: { userSeq: number; name: string }) =>
      blockNoteAuthor(userSeq, name),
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

  async function confirmBlock() {
    const userSeq = detail?.authorUserSeq;
    if (!detail || typeof userSeq !== 'number' || block.isPending) return;
    const { owner } = state;
    let message: string;
    try {
      message = await block.mutateAsync({ userSeq, name: detail.author });
    } catch (error) {
      notify(readErrorMessage(error));
      return;
    }
    void queryClient.resetQueries({ queryKey: noteKeys.user(readUserId()) });
    setPaperNotes(queryClient, owner, (notes) =>
      notes.filter((note) => note.authorUserSeq !== userSeq),
    );
    dialogs.closeDialog('block');
    state.select(null);
    state.syncNotes(owner);
    notify(message);
  }

  return {
    reason: report.reason,
    setReason: report.setReason,
    openReport,
    confirmReport: () => void confirmReport(),
    openBlock: () => dialogs.openDialog('block'),
    confirmBlock: () => void confirmBlock(),
  };
}
