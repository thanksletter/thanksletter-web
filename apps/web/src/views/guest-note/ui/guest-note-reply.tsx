'use client';

import { Button, ui } from '@thanksletter/ui';
import { useState } from 'react';

import { isSignedIn } from '@/entities/user';
import {
  LoginRequiredDialog,
  REPLY_GUEST_NOTE_TEXT,
  useReplyGuestNote,
} from '@/features/reply-guest-note';

import { guestNoteReplyMessage, isExpiredReply } from '../model/guest-note-reply-failure';
import { useGuestNoteLogin } from '../model/use-guest-note-login';
import styles from './guest-note-page.module.scss';

type GuestNoteReplyProps = {
  token: string;
  password: string | null;
  senderNickname: string;
  onExpired: () => void;
  onReplied: () => void;
};

export function GuestNoteReply({
  token,
  password,
  senderNickname,
  onExpired,
  onReplied,
}: GuestNoteReplyProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { reply, replying } = useReplyGuestNote(token);
  const goLogin = useGuestNoteLogin();

  const click = () => {
    if (!isSignedIn()) {
      setLoginOpen(true);
      return;
    }
    setMessage('');
    reply(password, {
      onReplied,
      onFailed: (error) => {
        if (isExpiredReply(error)) onExpired();
        else setMessage(guestNoteReplyMessage(error));
      },
    });
  };

  return (
    <div className={styles.reply}>
      <Button block disabled={replying} onClick={click}>
        {REPLY_GUEST_NOTE_TEXT.reply(senderNickname)}
      </Button>
      <p className={ui.fieldError} role="alert" hidden={message === ''}>
        {message}
      </p>
      <LoginRequiredDialog
        open={loginOpen}
        name={senderNickname}
        onClose={() => setLoginOpen(false)}
        onLogin={goLogin}
      />
    </div>
  );
}
