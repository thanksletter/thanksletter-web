'use client';

import { guestNoteFormMessage } from '../model/guest-note-failure';
import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { useOpenGuestNote } from '../model/use-open-guest-note';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteLetter } from './guest-note-letter';
import { GuestNotePasswordForm } from './guest-note-password-form';

type GuestNoteGateProps = { token: string };

export function GuestNoteGate({ token }: GuestNoteGateProps) {
  const { note, failure, opening, open } = useOpenGuestNote(token);

  if (note) return <GuestNoteLetter note={note} />;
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
