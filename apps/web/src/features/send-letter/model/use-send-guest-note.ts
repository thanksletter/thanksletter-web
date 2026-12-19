import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import {
  clearNoteDraft,
  GUEST_PASSWORD_RULE,
  guestPasswordError,
  noteBoxKey,
  sendGuestNote,
  uploadNotePhotos,
} from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { errorTextOf } from './error-text';

type GuestNoteInput = {
  body: string;
  sign: string;
  photos: string[];
  photoFileIds?: Record<string, string>;
  draftId: string;
};

export type GuestNoteResult = { link: string; password: string; expiresAt: string };

export function useSendGuestNote() {
  const client = useQueryClient();
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [result, setResult] = useState<GuestNoteResult | null>(null);

  const openChoice = () => setChoiceOpen(true);

  const closeChoice = () => setChoiceOpen(false);

  const openPassword = () => {
    setChoiceOpen(false);
    setSendError('');
    setPasswordOpen(true);
  };

  const closePassword = () => {
    if (!sending) setPasswordOpen(false);
  };

  const send = async (input: GuestNoteInput, password: string, onSent: () => void) => {
    if (sending) return;
    if (guestPasswordError(password)) {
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
      });
      if (userSeq !== readUserSeq()) return;
      await clearNoteDraft(input.draftId).catch(() => undefined);
      await client.invalidateQueries({ queryKey: noteBoxKey(String(userSeq), 'draft') });
      if (userSeq !== readUserSeq()) return;
      setResult({
        link: `${location.origin}${routes.guestNote}?token=${sent.linkToken}`,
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
    choiceOpen,
    passwordOpen,
    sending,
    sendError,
    result,
    openChoice,
    closeChoice,
    openPassword,
    closePassword,
    send,
  };
}

export type GuestNoteSender = ReturnType<typeof useSendGuestNote>;
