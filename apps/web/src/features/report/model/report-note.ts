import { type NoteReportReason, noteSeqOf, reportReceivedNote } from '@/entities/letter';

import { REPORT_REASONS } from './report-reasons';

const REASON_CODES: Record<string, NoteReportReason> = {
  spam: 'SPAM',
  abuse: 'HARASSMENT',
  etc: 'ETC',
};

export async function reportNote(code: string, reason: string) {
  const reasonCode = REASON_CODES[reason];
  if (!reasonCode) return;
  const detail =
    reasonCode === 'ETC' ? REPORT_REASONS.find((item) => item.value === reason)?.label : undefined;
  await reportReceivedNote(noteSeqOf(code), reasonCode, detail);
}
