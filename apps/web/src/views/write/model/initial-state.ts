import { type Draft, newDraftId, type NoteDraft, readDraft } from '@/entities/letter';
import { readUser } from '@/entities/user';

import { contentOf, type LetterContent } from './letter-change';
import { signOf } from './text-limit';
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
  base: LetterContent;
  fromServer: boolean;
};

function pickDraft(serverDraft: NoteDraft | null | undefined): Draft | null {
  const local = readDraft();
  if (!serverDraft) return local;
  return local?.draftId === serverDraft.draftId ? local : serverDraft;
}

export function readInitialState(serverDraft?: NoteDraft | null): InitialState {
  const user = readUser();
  const draft = pickDraft(serverDraft);
  const chosen = draft?.recipient?.name ? draft.recipient : null;
  const base = serverDraft
    ? contentOf(serverDraft, user.name)
    : contentOf({ recipient: draft?.handoff ? chosen : null }, user.name);
  return {
    userName: user.name,
    draftId: draft?.draftId ?? newDraftId(),
    step: 'body',
    chosen,
    body: draft?.body ?? '',
    sign: signOf(draft?.sign, user.name),
    photos: draft?.photos ?? [],
    photoFileIds: draft?.photoFileIds,
    base,
    fromServer: Boolean(serverDraft),
  };
}
