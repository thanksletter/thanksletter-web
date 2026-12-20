import { http } from '@/shared/api/api-client';

const NOTES = '/api/notes';

export const noteSeqOf = (code: string) => Number(code);

export async function removeReceivedNotes(noteSeqs: number[]) {
  await http.delete(`${NOTES}/received`, { json: { noteSeqs } });
}

export async function removeSentNotes(noteSeqs: number[]) {
  await http.delete(`${NOTES}/sent`, { json: { noteSeqs } });
}

export async function restoreTrashNotes(noteSeqs: number[]) {
  await http.post(`${NOTES}/trash/restore`, { json: { noteSeqs } });
}

export async function deleteTrashNotes(noteSeqs: number[]) {
  await http.delete(`${NOTES}/trash`, { json: { noteSeqs } });
}

export async function emptyTrashNotes() {
  await http.delete(`${NOTES}/trash/all`);
}

export type NoteReportReason = 'SPAM' | 'HARASSMENT' | 'ETC';

export async function reportReceivedNote(
  noteSeq: number,
  reasonCode: NoteReportReason,
  detail?: string,
) {
  await http.post(`${NOTES}/${noteSeq}/reports`, { json: { reasonCode, detail } });
}
