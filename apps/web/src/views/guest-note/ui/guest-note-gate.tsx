'use client';

import { useDemoSession } from '@/entities/user';

import { guestNoteFormMessage } from '../model/guest-note-failure';
import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { useOpenGuestNote } from '../model/use-open-guest-note';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteLetter } from './guest-note-letter';
import { GuestNotePasswordForm } from './guest-note-password-form';
import { GuestNoteReply } from './guest-note-reply';
import { GuestNoteReplyPasswordForm } from './guest-note-reply-password-form';

type GuestNoteGateProps = { token: string; replyIntent: boolean };

export function GuestNoteGate({ token, replyIntent }: GuestNoteGateProps) {
  const { note, password, failure, opening, open, expire, forgetPassword } =
    useOpenGuestNote(token);
  const session = useDemoSession();

  if (replyIntent && session?.signedIn && failure !== 'expired') {
    return <GuestNoteReplyPasswordForm token={token} onExpired={expire} />;
  }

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
