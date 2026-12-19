'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import type { Letter } from '@/entities/letter';
import { blockLetterSender } from '@/features/block-user';
import { isReportDetailValid, reportNote, useReport } from '@/features/report';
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
  const [reportDetail, setReportDetail] = useState('');
  const [reporting, setReporting] = useState(false);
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
    if (reporting || !received || !report.reason) return;
    if (report.reason === 'etc' && !isReportDetailValid(reportDetail)) return;
    setReporting(true);
    try {
      await reportNote(received.code, report.reason, reportDetail);
    } catch (error) {
      setAlert({ text: readErrorMessage(error), kind: 'error' });
      return;
    } finally {
      setReporting(false);
    }
    setDialog(null);
    setReported((codes) => [...codes, received.code]);
    info(report.submit());
  };

  const openDialog = (name: DialogName) => {
    closeMenu();
    if (name === 'report') {
      report.clear();
      setReportDetail('');
    }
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
      reportDetail,
      setReportDetail,
      reporting,
      close: () => {
        if (!reporting) setDialog(null);
      },
      confirmStop,
      confirmBlock,
      confirmReport: () => void confirmReport(),
    },
  };
}
