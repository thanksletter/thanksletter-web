import { DEFAULT_ERROR_MESSAGE, readErrorStatus } from '@thanksletter/api';

import { GUEST_NOTE_VIEW_TEXT } from './guest-note-text';

export type GuestNoteFailure = 'wrongPassword' | 'locked' | 'expired' | 'missing' | 'unknown';

const FAILURE_BY_STATUS: Record<number, GuestNoteFailure> = {
  400: 'missing',
  403: 'wrongPassword',
  404: 'missing',
  410: 'expired',
  429: 'locked',
};

export function guestNoteFailureOf(error: unknown): GuestNoteFailure {
  const status = readErrorStatus(error);
  return (status === null ? undefined : FAILURE_BY_STATUS[status]) ?? 'unknown';
}

export const isClosedFailure = (failure: GuestNoteFailure | null) =>
  failure === 'expired' || failure === 'missing';

const FORM_MESSAGES: Record<GuestNoteFailure, string> = {
  wrongPassword: GUEST_NOTE_VIEW_TEXT.wrongPassword,
  locked: GUEST_NOTE_VIEW_TEXT.locked,
  unknown: DEFAULT_ERROR_MESSAGE,
  expired: '',
  missing: '',
};

export const guestNoteFormMessage = (failure: GuestNoteFailure | null) =>
  failure === null ? '' : FORM_MESSAGES[failure];
