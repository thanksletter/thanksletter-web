import { readUserSeq } from '@/shared/lib/session-user';
import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Draft, type Letter, type LetterPerson } from '../model/letter';
import { OUTBOX } from './demo-outbox';

const DRAFT_KEY = 'thanksletter.demo.draft';
const REQUEST_KEY = 'thanksletter.demo.draft-request';
const RECEIVED_KEY = 'thanksletter.demo.received';
const DRAFT_KEEP_MS = 90 * 24 * 60 * 60 * 1000;

function userKey(name: string) {
  const userSeq = readUserSeq();
  return userSeq === undefined ? null : `${name}.${userSeq}`;
}

const draftKey = () => userKey(DRAFT_KEY);
const requestKey = () => userKey(REQUEST_KEY);

const isExpired = (draft: Draft) => Date.now() - (draft.savedAt ?? 0) > DRAFT_KEEP_MS;

export function readDraft() {
  const key = draftKey();
  const draft = key ? readJSON<Draft | null>(key, () => null) : null;
  if (!draft || !isExpired(draft)) return draft;
  clearDraft();
  return null;
}

export function saveDraft(draft: Draft) {
  const key = draftKey();
  return key !== null && writeJSON(key, { ...draft, savedAt: Date.now() });
}

export const handOffDraft = (draft: Draft) => saveDraft({ ...draft, handoff: true });

function removeItem(key: string | null) {
  try {
    if (key) localStorage.removeItem(key);
  } catch {
    return;
  }
}

let unsavedRequest: { key: string; draft: Draft } | null = null;

export function clearDraftRequest() {
  unsavedRequest = null;
  removeItem(requestKey());
}

export function clearDraft() {
  removeItem(draftKey());
  clearDraftRequest();
}

const hasContent = (draft: Draft | null) => Boolean(draft?.body?.trim() || draft?.photos?.length);

export function requestDraft(draft: Draft) {
  const key = requestKey();
  if (!key || !hasContent(readDraft())) {
    handOffDraft(draft);
    return;
  }
  clearDraftRequest();
  if (!writeJSON(key, draft)) unsavedRequest = { key, draft };
}

export function readDraftRequest() {
  const key = requestKey();
  if (!key || !hasContent(readDraft())) return null;
  return unsavedRequest?.key === key
    ? unsavedRequest.draft
    : readJSON<Draft | null>(key, () => null);
}

export function readLetter(code?: string | null): Letter | null {
  if (!code) return null;
  return OUTBOX.find((letter) => letter.code === code) ?? null;
}

export function isSentLetter(code: string) {
  return OUTBOX.some((letter) => letter.code === code);
}

const readReceived = () => readJSON<string[]>(RECEIVED_KEY, () => []);

export function keepReceived(code: string) {
  if (!readReceived().includes(code)) writeJSON(RECEIVED_KEY, [code, ...readReceived()]);
}

export const isMine = (person: LetterPerson | null | undefined, readMyId: () => string) =>
  Boolean(person?.self) || person?.uid === readMyId();

export function collectReceived(readMyId: () => string): Letter[] {
  const kept = readReceived()
    .map(readLetter)
    .filter((letter): letter is Letter => letter !== null)
    .map((letter) => ({ ...letter, short: '오늘' }));
  return kept.filter((letter) => isMine(letter.to, readMyId));
}

export function preview(body: string) {
  return body.split('\n').find((line) => line.trim()) ?? '';
}
