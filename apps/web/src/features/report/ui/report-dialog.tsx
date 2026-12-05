'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { REPORT_REASONS } from '../model/report-reasons';
import { ReportReason } from './report-reason';

type ReportDialogProps = {
  open: boolean;
  reason: string;
  onReason: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  titleId?: string;
  inputName?: string;
  dataName?: string;
};

export function ReportDialog({
  open,
  reason,
  onReason,
  onClose,
  onConfirm,
  title = '신고할까요?',
  titleId = 'report-title',
  inputName = 'reason',
  dataName,
}: ReportDialogProps) {
  return (
    <Layer open={open} onClose={onClose} data-name={dataName} aria-labelledby={titleId}>
      <Sheet panel>
        <h2 className={ui.sheetTitle} id={titleId}>
          {title}
        </h2>
        <p className={ui.sheetBody}>이유를 선택해 주세요. 운영팀이 확인해요.</p>
        <fieldset className={ui.reportReasons}>
          <legend className={ui.visuallyHidden}>신고 이유</legend>
          {REPORT_REASONS.map((item) => (
            <ReportReason
              key={item.value}
              name={inputName}
              value={item.value}
              label={item.label}
              checked={reason === item.value}
              onSelect={onReason}
            />
          ))}
        </fieldset>
        <ConfirmDock
          confirmLabel="신고"
          variant="danger"
          disabled={!reason}
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
