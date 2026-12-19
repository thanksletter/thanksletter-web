import { type Draft, newDraftId, readDraft } from '@/entities/letter';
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

export function readInitialState(serverDraft?: Draft | null): InitialState {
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
  const local = readDraft();
  const draft =
    local && (local.handoff || !local.synced || serverDraft === undefined) ? local : serverDraft;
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
