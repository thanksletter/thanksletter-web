'use client';

import { useSearchParams } from 'next/navigation';

import { GUEST_NOTE_LINK_TOKEN_LENGTH, GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteGate } from './guest-note-gate';
import { GuestNoteShell } from './guest-note-shell';

const TOKEN_PARAM = 'token';

export function GuestNoteView() {
  const token = useSearchParams().get(TOKEN_PARAM) ?? '';
  return (
    <GuestNoteShell>
      {token.length === GUEST_NOTE_LINK_TOKEN_LENGTH ? (
        <GuestNoteGate key={token} token={token} />
      ) : (
        <GuestNoteClosed title={GUEST_NOTE_VIEW_TEXT.missingTitle} />
      )}
    </GuestNoteShell>
  );
}
