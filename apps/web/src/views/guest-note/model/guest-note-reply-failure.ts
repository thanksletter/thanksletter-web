import { DEFAULT_ERROR_MESSAGE, readErrorMessage, readErrorStatus } from '@thanksletter/api';

import { GUEST_NOTE_VIEW_TEXT } from './guest-note-text';

const MISSING_STATUSES = [400, 404];

export const isExpiredReply = (error: unknown) => readErrorStatus(error) === 410;

export function guestNoteReplyMessage(error: unknown) {
  const status = readErrorStatus(error);
  if (status === 403) return readErrorMessage(error);
  if (status === 409) return GUEST_NOTE_VIEW_TEXT.replyConflict;
  if (status === 429) return GUEST_NOTE_VIEW_TEXT.locked;
  if (status !== null && MISSING_STATUSES.includes(status))
    return GUEST_NOTE_VIEW_TEXT.missingTitle;
  return DEFAULT_ERROR_MESSAGE;
}
