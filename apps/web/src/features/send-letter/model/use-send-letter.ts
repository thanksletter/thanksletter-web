import { useEffect, useRef, useState } from 'react';

import type { LetterPerson } from '@/entities/letter';
import { addSent, createCode, type Letter } from '@/entities/letter';
import { readUserId } from '@/entities/user';
import { routes } from '@/shared/config/routes';

const SEND_DELAY = 900;
const LETTER_DATE = '2026년 12월 24일';

type LetterInput = {
  userName: string;
  sign: string;
  to: LetterPerson;
  body: string;
  photos: string[];
};

export function useSendLetter(initialOpen: boolean) {
  const [confirmOpen, setConfirmOpen] = useState(initialOpen);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [sentLink, setSentLink] = useState('');
  const [sentName, setSentName] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const openConfirm = () => {
    setSending(false);
    setSendError(false);
    setConfirmOpen(true);
  };

  const closeConfirm = () => {
    if (!sending) setConfirmOpen(false);
  };

  const send = (input: LetterInput, onSent: () => void) => {
    const letter: Letter = {
      code: createCode(),
      from: { name: input.userName, uid: readUserId(), self: true, tone: 4 },
      sign: input.sign,
      to: { ...input.to },
      body: input.body,
      photos: input.photos,
      date: LETTER_DATE,
    };
    setSendError(false);
    setSending(true);
    timer.current = setTimeout(() => {
      setSending(false);
      if (!addSent({ ...letter, sentAt: Date.now() })) {
        setSendError(true);
        return;
      }
      setSentLink(new URL(`${routes.letter}?code=${letter.code}`, location.origin).href);
      setSentName(letter.to.name);
      setConfirmOpen(false);
      onSent();
    }, SEND_DELAY);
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
