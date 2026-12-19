'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import type { Letter } from '@/entities/letter';
import { blockLetterSender } from '@/features/block-user';
import { reportNote, useReport } from '@/features/report';
import { useStopSharing } from '@/features/stop-sharing';

import type { DialogName, DialogState } from './use-letter-actions';

type DialogDeps = DialogState & {
  received: Letter | null;
  sent: Letter | null;
  refresh: () => void;
  closeMenu: () => void;
  info: (text: string) => void;
};

export function useLetterDialogs(deps: DialogDeps) {
  const { dialog, setDialog, setAlert, received, sent, refresh, closeMenu, info } = deps;
  const report = useReport();
  const sharing = useStopSharing();
  const [reported, setReported] = useState<string[]>([]);

  const confirmStop = () => {
    if (sent) sharing.stop(sent.code);
    setDialog(null);
    refresh();
  };

  const confirmBlock = () => {
    setDialog(null);
    if (!received) return;
    const message = blockLetterSender(received);
    refresh();
    info(message);
  };

  const confirmReport = async () => {
    setDialog(null);
    if (!received) return;
    try {
      await reportNote(received.code, report.reason);
    } catch (error) {
      setAlert({ text: readErrorMessage(error), kind: 'error' });
      return;
    }
    setReported((codes) => [...codes, received.code]);
    info(report.submit());
  };

  const openDialog = (name: DialogName) => {
    closeMenu();
    if (name === 'report') report.clear();
    setDialog(name);
  };

  return {
    reported,
    openDialog,
    dialogs: {
      open: dialog,
      stopName: sent?.to.name ?? '',
      blockName: received?.from.name ?? '',
      reason: report.reason,
      setReason: report.setReason,
      close: () => setDialog(null),
      confirmStop,
      confirmBlock,
      confirmReport: () => void confirmReport(),
    },
  };
}
