import { queryOptions } from '@tanstack/react-query';
import { type Payload } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { readUserSeq } from '@/shared/lib/session-user';

import type { Draft } from '../model/letter';
import { noteKeys } from './note-keys';
import { DELETED_USER, noteDate } from './note-paging';
import { recipientSeqOf, uploadNotePhotos } from './note-send';

const DRAFT = '/api/notes/draft';
const DAY = 24 * 60 * 60 * 1000;
const KEEP_DAYS = 90;

type DraftResponse = {
  draftId: string;
  recipientUserSeq: number | null;
  recipientNickname: string | null;
  content: string;
  signature: string | null;
  photos: { fileId: string; url: string }[];
  savedAt: string;
};

export type NoteDraft = Draft & { draftId: string; removeOn: string };

export const newDraftId = () => crypto.randomUUID();

export function noteDraft(response: DraftResponse): NoteDraft | null {
  const { recipientUserSeq, recipientNickname, content, signature, photos } = response;
  if (recipientUserSeq === null && !content && !signature && photos.length === 0) return null;
  const expiresAt = new Date(Date.parse(response.savedAt) + KEEP_DAYS * DAY);
  return {
    draftId: response.draftId,
    recipient:
      recipientUserSeq === null
        ? null
        : { name: recipientNickname ?? DELETED_USER, uid: String(recipientUserSeq) },
    body: content,
    sign: signature ?? undefined,
    photos: photos.map((photo) => photo.url),
    photoFileIds: Object.fromEntries(photos.map(({ url, fileId }) => [url, fileId])),
    savedAt: Date.parse(response.savedAt),
    removeOn: noteDate(expiresAt.toISOString()),
  };
}

async function fetchDraft({ signal }: { signal: AbortSignal }) {
  const payload = await http.get(DRAFT, { signal }).json<Payload<DraftResponse>>();
  return payload.data ? noteDraft(payload.data) : null;
}

export const draftQuery = (userId: string) =>
  queryOptions({ queryKey: noteKeys.draft(userId), staleTime: 0, queryFn: fetchDraft });

export const draftRestoreQuery = (userId: string, entryId: string) =>
  queryOptions({
    queryKey: noteKeys.draftRestore(userId, entryId),
    queryFn: fetchDraft,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    networkMode: 'always',
  });

type DraftInput = Pick<Draft, 'recipient' | 'body' | 'sign' | 'photos' | 'photoFileIds'> & {
  draftId: string;
};

export async function saveNoteDraft(draft: DraftInput) {
  const userSeq = readUserSeq();
  const fileIds = await uploadNotePhotos(draft.photos ?? [], draft.photoFileIds);
  if (userSeq !== readUserSeq()) return;
  await http.put(DRAFT, {
    json: {
      draftId: draft.draftId,
      recipientUserSeq: recipientSeqOf(draft.recipient?.uid),
      content: draft.body ?? '',
      signature: draft.sign ?? null,
      fileIds,
    },
  });
}

export async function clearNoteDraft(draftId: string) {
  await http.put(DRAFT, {
    json: { draftId, recipientUserSeq: null, content: '', signature: null, fileIds: [] },
  });
}
