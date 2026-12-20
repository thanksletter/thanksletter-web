'use client';

import { guestNoteFormMessage } from '../model/guest-note-failure';
import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { useOpenGuestNote } from '../model/use-open-guest-note';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteLetter } from './guest-note-letter';
import { GuestNotePasswordForm } from './guest-note-password-form';
import { GuestNoteReply } from './guest-note-reply';

type GuestNoteGateProps = { token: string };

export function GuestNoteGate({ token }: GuestNoteGateProps) {
  const { note, password, failure, opening, open, expire, forgetPassword } =
    useOpenGuestNote(token);

  if (note) {
    return (
      <>
        <GuestNoteLetter note={note} />
        {password !== null && note.senderNickname !== null && (
          <GuestNoteReply
            token={token}
            password={password}
            senderNickname={note.senderNickname}
            onExpired={expire}
            onReplied={forgetPassword}
          />
        )}
      </>
    );
  }
  if (failure === 'expired') return <GuestNoteClosed title={GUEST_NOTE_VIEW_TEXT.expiredTitle} />;
  if (failure === 'missing') return <GuestNoteClosed title={GUEST_NOTE_VIEW_TEXT.missingTitle} />;
  return (
    <GuestNotePasswordForm
      opening={opening}
      message={guestNoteFormMessage(failure)}
      onOpen={open}
    />
  );
}
