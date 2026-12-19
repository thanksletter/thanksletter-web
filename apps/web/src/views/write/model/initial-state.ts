import { newDraftId, readDraft } from '@/entities/letter';
import { readUser } from '@/entities/user';

import { currentLayer } from './history-layer';
import type { Recipient, Step } from './types';

export type InitialState = {
  userName: string;
  draftId: string;
  step: Step;
  chosen: Recipient | null;
  body: string;
  sign: string;
  photos: string[];
  bodyBase: boolean;
  confirm: boolean;
};

export function readInitialState(): InitialState {
  const user = readUser();
  const base: InitialState = {
    userName: user.name,
    draftId: newDraftId(),
    step: 'recipient',
    chosen: null,
    body: '',
    sign: user.name,
    photos: [],
    bodyBase: false,
    confirm: false,
  };
  const draft = readDraft();
  const confirming = new URLSearchParams(location.search).get('step') === 'confirm';
  if (!draft?.recipient?.name || !(draft.handoff || confirming)) return base;
  const body = draft.body ?? '';
  return {
    ...base,
    step: 'body',
    draftId: draft.draftId ?? base.draftId,
    chosen: draft.recipient,
    body,
    sign: draft.sign || user.name,
    photos: draft.photos ?? [],
    bodyBase: !currentLayer(),
    confirm: confirming && body.trim() !== '',
  };
}
