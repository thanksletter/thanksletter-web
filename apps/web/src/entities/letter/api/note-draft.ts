import { queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { readUserSeq } from '@/shared/lib/session-user';

import type { Draft } from '../model/letter';
import { noteKeys } from './note-keys';
import { DELETED_USER, noteDate } from './note-paging';
import { forgetUploadedPhotos, recipientSeqOf, uploadNotePhotos } from './note-send';

const DRAFT = '/api/notes/draft';
const DRAFTS = '/api/notes/drafts';
const DAY = 24 * 60 * 60 * 1000;
const KEEP_DAYS = 90;

type DraftSummaryResponse = {
  draftId: string;
  recipientUserSeq: number | null;
  recipientNickname: string | null;
  preview: string;
  savedAt: string;
};

type DraftResponse = Omit<DraftSummaryResponse, 'preview'> & {
  content: string;
  signature: string | null;
  photos: { fileId: string; url: string }[];
};

export type NoteDraft = Draft & { draftId: string; removeOn: string };

export type DraftEntry = {
  draftId: string;
  recipientName: string | null;
  preview: string;
  removeOn: string;
};

export const newDraftId = () => crypto.randomUUID();

const removeOnOf = (savedAt: string) =>
  noteDate(new Date(Date.parse(savedAt) + KEEP_DAYS * DAY).toISOString());

const recipientNameOf = (seq: number | null, nickname: string | null) =>
  seq === null ? null : (nickname ?? DELETED_USER);

export function draftEntry(response: DraftSummaryResponse): DraftEntry {
  return {
    draftId: response.draftId,
    recipientName: recipientNameOf(response.recipientUserSeq, response.recipientNickname),
    preview: response.preview,
    removeOn: removeOnOf(response.savedAt),
  };
}

export function noteDraft(response: DraftResponse): NoteDraft {
  const { recipientUserSeq, recipientNickname, content, signature, photos } = response;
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
    removeOn: removeOnOf(response.savedAt),
  };
}

export const draftListQuery = (userId: string) =>
  queryOptions({
    queryKey: noteKeys.drafts(userId),
    staleTime: 0,
    queryFn: async ({ signal }) =>
      readData(await http.get(DRAFTS, { signal }).json<Payload<DraftSummaryResponse[]>>()).map(
        draftEntry,
      ),
  });

export const draftDetailQuery = (userId: string, draftId: string) =>
  queryOptions({
    queryKey: noteKeys.draftDetail(userId, draftId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    networkMode: 'always',
    queryFn: async ({ signal }) =>
      noteDraft(
        readData(await http.get(`${DRAFTS}/${draftId}`, { signal }).json<Payload<DraftResponse>>()),
      ),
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
  forgetUploadedPhotos(fileIds);
}

export async function clearNoteDraft(draftId: string) {
  await http.delete(`${DRAFTS}/${draftId}`);
}
