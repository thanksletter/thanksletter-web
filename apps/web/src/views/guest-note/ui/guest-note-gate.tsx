'use client';

import { useSuspenseQuery } from '@tanstack/react-query';

import { useDemoSession } from '@/entities/user';

import { guestNoteEntryQuery } from '../model/guest-note-entry';
import { guestNoteFormMessage, isClosedFailure } from '../model/guest-note-failure';
import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { useOpenGuestNote } from '../model/use-open-guest-note';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteLetter } from './guest-note-letter';
import { GuestNotePasswordForm } from './guest-note-password-form';
import { GuestNoteReply } from './guest-note-reply';
import { GuestNoteReplyPasswordForm } from './guest-note-reply-password-form';

type GuestNoteGateProps = { token: string; replyIntent: boolean };

export function GuestNoteGate({ token, replyIntent }: GuestNoteGateProps) {
  const { data: entry } = useSuspenseQuery(guestNoteEntryQuery(token));
  const { note, password, failure, replied, opening, open, expire, finishReply } = useOpenGuestNote(
    token,
    entry,
  );
  const session = useDemoSession();

  if (replyIntent && session?.signedIn && !note && !isClosedFailure(failure)) {
    return (
      <GuestNoteReplyPasswordForm
        token={token}
        initialMessage={guestNoteFormMessage(failure)}
        onExpired={expire}
      />
    );
  }

  if (note) {
    return (
      <>
        <GuestNoteLetter note={note} />
        {!replied && note.senderNickname !== null && (
          <GuestNoteReply
            token={token}
            password={password}
            senderNickname={note.senderNickname}
            onExpired={expire}
            onReplied={finishReply}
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
