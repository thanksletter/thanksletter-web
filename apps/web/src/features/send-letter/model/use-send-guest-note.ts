import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import {
  clearNoteDraft,
  GUEST_PASSWORD_RULE,
  guestPasswordError,
  noteKeys,
  sendGuestNote,
  uploadNotePhotos,
} from '@/entities/letter';
import { readUserSeq } from '@/entities/user';

import { errorTextOf } from './error-text';
import { guestNoteLink } from './guest-note-link';

type GuestNoteInput = {
  body: string;
  sign: string;
  photos: string[];
  photoFileIds?: Record<string, string>;
  draftId: string;
};

export type GuestNoteResult = { link: string; password: string | null; expiresAt: string };

export function useSendGuestNote() {
  const client = useQueryClient();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [result, setResult] = useState<GuestNoteResult | null>(null);

  const openPassword = () => {
    setSendError('');
    setPasswordOpen(true);
  };

  const closePassword = () => {
    if (!sending) setPasswordOpen(false);
  };

  const send = async (input: GuestNoteInput, password: string | null, onSent: () => void) => {
    if (sending) return;
    if (password !== null && guestPasswordError(password)) {
      setSendError(GUEST_PASSWORD_RULE);
      return;
    }
    setSendError('');
    setSending(true);
    const userSeq = readUserSeq();
    try {
      const fileIds = await uploadNotePhotos(input.photos, input.photoFileIds);
      if (userSeq !== readUserSeq()) return;
      const sent = await sendGuestNote({
        content: input.body,
        signature: input.sign,
        password,
        fileIds,
        draftId: input.draftId,
      });
      if (userSeq !== readUserSeq()) return;
      await clearNoteDraft(input.draftId).catch(() => undefined);
      await Promise.all([
        client.invalidateQueries({ queryKey: noteKeys.drafts(String(userSeq)) }),
        client.invalidateQueries({ queryKey: noteKeys.sentGuestNotes(String(userSeq)) }),
      ]);
      if (userSeq !== readUserSeq()) return;
      setResult({
        link: guestNoteLink(sent.linkToken),
        password,
        expiresAt: sent.expiresAt,
      });
      setPasswordOpen(false);
      onSent();
    } catch (error) {
      setSendError(errorTextOf(error));
    } finally {
      setSending(false);
    }
  };

  return {
    passwordOpen,
    sending,
    sendError,
    result,
    openPassword,
    closePassword,
    send,
  };
}

export type GuestNoteSender = ReturnType<typeof useSendGuestNote>;
