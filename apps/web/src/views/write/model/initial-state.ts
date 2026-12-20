import { type Draft, newDraftId, type NoteDraft, readDraft } from '@/entities/letter';
import { readUser } from '@/entities/user';

import type { Recipient, Step } from './types';

export type InitialState = {
  userName: string;
  draftId: string;
  step: Step;
  chosen: Recipient | null;
  body: string;
  sign: string;
  photos: string[];
  photoFileIds?: Record<string, string>;
  confirm: boolean;
};

function pickDraft(serverDraft: NoteDraft | null | undefined): Draft | null {
  const local = readDraft();
  if (!serverDraft) return local;
  const newer = local?.draftId === serverDraft.draftId && !local.synced;
  return newer ? local : serverDraft;
}

export function readInitialState(serverDraft?: NoteDraft | null): InitialState {
  const user = readUser();
  const base: InitialState = {
    userName: user.name,
    draftId: newDraftId(),
    step: 'body',
    chosen: null,
    body: '',
    sign: user.name,
    photos: [],
    confirm: false,
  };
  const draft = pickDraft(serverDraft);
  const confirming = new URLSearchParams(location.search).get('step') === 'confirm';
  if (!draft) return base;
  const chosen = draft.recipient?.name ? draft.recipient : null;
  const body = draft.body ?? '';
  return {
    ...base,
    draftId: draft.draftId ?? base.draftId,
    chosen,
    body,
    sign: draft.sign || user.name,
    photos: draft.photos ?? [],
    photoFileIds: draft.photoFileIds,
    confirm: Boolean(chosen) && (confirming || Boolean(draft.done)) && body.trim() !== '',
  };
}
