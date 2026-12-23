'use client';

import { useState } from 'react';

import { useReplyGuestNote } from '@/features/reply-guest-note';

import { guestNoteReplyMessage, isExpiredReply } from '../model/guest-note-reply-failure';
import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { GuestNotePasswordForm } from './guest-note-password-form';

type GuestNoteReplyPasswordFormProps = {
  token: string;
  initialMessage: string;
  onExpired: () => void;
};

export function GuestNoteReplyPasswordForm({
  token,
  initialMessage,
  onExpired,
}: GuestNoteReplyPasswordFormProps) {
  const [message, setMessage] = useState(initialMessage);
  const [accepted, setAccepted] = useState(false);
  const { reply, replying } = useReplyGuestNote(token);

  const submit = (password: string, onFailed: () => void) => {
    setMessage('');
    reply(password, {
      onReplied: () => setAccepted(true),
      onFailed: (error) => {
        if (isExpiredReply(error)) {
          onExpired();
          return;
        }
        setMessage(guestNoteReplyMessage(error));
        onFailed();
      },
    });
  };

  return (
    <GuestNotePasswordForm
      opening={replying || accepted}
      message={message}
      onOpen={submit}
      title={GUEST_NOTE_VIEW_TEXT.replyPasswordTitle}
      submitLabel={GUEST_NOTE_VIEW_TEXT.replyWrite}
      pendingLabel={GUEST_NOTE_VIEW_TEXT.replyWriting}
    />
  );
}
