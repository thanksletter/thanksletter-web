'use client';

import { GUEST_NOTE_TEXT } from './guest-note-text';
import { useCopyGuestNote } from './use-copy-guest-note';

const SILENT_SHARE_ERRORS = ['AbortError', 'InvalidStateError'];

export function useShareGuestNote() {
  const copy = useCopyGuestNote();

  return async (link: string) => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: GUEST_NOTE_TEXT.shareTitle, url: link });
        return;
      } catch (error) {
        if (SILENT_SHARE_ERRORS.includes((error as Error).name)) return;
      }
    }
    await copy(link, GUEST_NOTE_TEXT.linkCopied);
  };
}
