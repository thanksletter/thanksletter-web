'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { isReportDetailValid, REPORT_DETAIL_LIMIT, reportDetailLength } from '../model/report-note';
import { REPORT_REASONS } from '../model/report-reasons';
import styles from './report-detail.module.scss';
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
  detail?: { value: string; onChange: (value: string) => void };
  submitting?: boolean;
  error?: string;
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
  detail,
  submitting = false,
  error = '',
}: ReportDialogProps) {
  const etcDetail = reason === 'etc' ? detail : undefined;
  return (
    <Layer
      open={open}
      onClose={onClose}
      onCancel={(event) => {
        if (submitting) event.preventDefault();
      }}
      data-name={dataName}
      aria-labelledby={titleId}
    >
      <Sheet panel>
        <h2 className={ui.sheetTitle} id={titleId}>
          {title}
        </h2>
        <p className={ui.sheetBody}>이유를 선택해 주세요. 운영팀이 확인해요.</p>
        <fieldset className={ui.reportReasons} disabled={submitting}>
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
        {etcDetail && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${titleId}-detail`}>
              신고 내용
            </label>
            <textarea
              className={styles.textarea}
              id={`${titleId}-detail`}
              value={etcDetail.value}
              onChange={(event) => etcDetail.onChange(event.target.value)}
              aria-describedby={`${titleId}-detail-length`}
              disabled={submitting}
              required
              rows={3}
            />
            <p className={styles.count} id={`${titleId}-detail-length`}>
              {reportDetailLength(etcDetail.value)} / {REPORT_DETAIL_LIMIT}자
            </p>
          </div>
        )}
        <p className={ui.fieldError} role="alert" hidden={error === ''}>
          {error}
        </p>
        <ConfirmDock
          confirmLabel="신고"
          variant="danger"
          disabled={submitting || !reason || (!!etcDetail && !isReportDetailValid(etcDetail.value))}
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </Sheet>
    </Layer>
  );
}
