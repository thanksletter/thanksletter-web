import { type NoteReportReason, noteSeqOf, reportReceivedNote } from '@/entities/letter';

export const REPORT_DETAIL_LIMIT = 500;
export const REPORT_DETAIL_ERROR = '신고 내용을 1자 이상 500자 이하로 입력해 주세요.';
export const reportDetailLength = (detail: string) => [...detail.trim()].length;

export function isReportDetailValid(detail: string) {
  const length = reportDetailLength(detail);
  return length > 0 && length <= REPORT_DETAIL_LIMIT;
}

const REASON_CODES: Record<string, NoteReportReason> = {
  spam: 'SPAM',
  abuse: 'HARASSMENT',
  etc: 'ETC',
};

export async function reportNote(code: string, reason: string, detail = '') {
  const reasonCode = REASON_CODES[reason];
  if (!reasonCode) return;
  if (reasonCode === 'ETC' && !isReportDetailValid(detail)) throw new Error(REPORT_DETAIL_ERROR);
  await reportReceivedNote(
    noteSeqOf(code),
    reasonCode,
    reasonCode === 'ETC' ? detail.trim() : undefined,
  );
}
