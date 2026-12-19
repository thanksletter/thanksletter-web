import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import type { LetterPerson } from '@/entities/letter';
import {
  noteBoxKey,
  RECIPIENT_ERROR,
  recipientSeqOf,
  sendNote,
  uploadNotePhotos,
} from '@/entities/letter';
import { readUserId, readUserSeq } from '@/entities/user';
import { routes } from '@/shared/config/routes';

type LetterInput = {
  sign: string;
  to: LetterPerson;
  body: string;
  photos: string[];
  photoFileIds?: Record<string, string>;
  draftId: string;
};

function errorTextOf(error: unknown) {
  if (error instanceof Error && !('response' in error)) return error.message;
  return readErrorMessage(error);
}

export function useSendLetter(initialOpen: boolean) {
  const client = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(initialOpen);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sentLink, setSentLink] = useState('');
  const [sentName, setSentName] = useState('');

  const openConfirm = () => {
    setSending(false);
    setSendError('');
    setConfirmOpen(true);
  };

  const closeConfirm = () => {
    if (!sending) setConfirmOpen(false);
  };

  const send = async (input: LetterInput, onSent: () => void) => {
    setSendError('');
    setSending(true);
    const userSeq = readUserSeq();
    try {
      const recipientUserSeq = recipientSeqOf(input.to.uid);
      if (!recipientUserSeq) throw new Error(RECIPIENT_ERROR);
      const fileIds = await uploadNotePhotos(input.photos, input.photoFileIds);
      if (userSeq !== readUserSeq()) return;
      const noteSeq = await sendNote({
        recipientUserSeq,
        content: input.body,
        signature: input.sign,
        fileIds,
        draftId: input.draftId,
      });
      if (userSeq !== readUserSeq()) return;
      await Promise.all([
        client.invalidateQueries({ queryKey: noteBoxKey(readUserId(), 'sent') }),
        client.invalidateQueries({ queryKey: noteBoxKey(String(userSeq), 'draft') }),
      ]);
      if (userSeq !== readUserSeq()) return;
      setSentLink(new URL(`${routes.letter}?code=${noteSeq}`, location.origin).href);
      setSentName(input.to.name);
      setConfirmOpen(false);
      onSent();
    } catch (error) {
      setSendError(errorTextOf(error));
    } finally {
      setSending(false);
    }
  };

  return {
    confirmOpen,
    setConfirmOpen,
    sending,
    sendError,
    sentLink,
    sentName,
    openConfirm,
    closeConfirm,
    send,
  };
}

export type LetterSender = ReturnType<typeof useSendLetter>;
