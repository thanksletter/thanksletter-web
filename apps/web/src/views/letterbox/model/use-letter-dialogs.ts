'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import type { Letter } from '@/entities/letter';
import { isReportDetailValid, reportNote, useReport } from '@/features/report';

import type { DialogName, DialogState } from './use-letter-actions';
import { useExpireDetails, useRefreshBoxes } from './use-refresh-boxes';

type DialogDeps = Omit<DialogState, 'setAlert'> & {
  received: Letter | null;
  closeMenu: () => void;
  info: (text: string) => void;
};

export function useLetterDialogs(deps: DialogDeps) {
  const { dialog, setDialog, received, closeMenu, info } = deps;
  const report = useReport();
  const refreshBoxes = useRefreshBoxes();
  const expireDetails = useExpireDetails();
  const [reportDetail, setReportDetail] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reported, setReported] = useState<string[]>([]);

  const confirmReport = async () => {
    if (reporting || !received || !report.reason) return;
    if (report.reason === 'etc' && !isReportDetailValid(reportDetail)) return;
    setReporting(true);
    setReportError('');
    try {
      await reportNote(received.code, report.reason, reportDetail);
    } catch (error) {
      setReportError(readErrorMessage(error));
      return;
    } finally {
      setReporting(false);
    }
    setDialog(null);
    setReported((codes) => [...codes, received.code]);
    info(report.submit());
    void refreshBoxes('received', 'trash');
    void expireDetails();
  };

  const openDialog = (name: DialogName) => {
    closeMenu();
    if (name === 'report') {
      report.clear();
      setReportDetail('');
      setReportError('');
    }
    setDialog(name);
  };

  return {
    reported,
    openDialog,
    dialogs: {
      open: dialog,
      reason: report.reason,
      setReason: report.setReason,
      reportDetail,
      setReportDetail,
      reporting,
      reportError,
      close: () => {
        if (!reporting) setDialog(null);
      },
      confirmReport: () => void confirmReport(),
    },
  };
}
