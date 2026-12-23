'use client';

import { AsyncBoundary } from '@thanksletter/ui/async-boundary';
import { useSearchParams } from 'next/navigation';

import { GUEST_NOTE_REPLY_PARAM } from '@/shared/config/routes';

import { GUEST_NOTE_LINK_TOKEN_LENGTH, GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import { useMounted } from '../model/use-mounted';
import { GuestNoteClosed } from './guest-note-closed';
import { GuestNoteGate } from './guest-note-gate';
import { GuestNoteShell } from './guest-note-shell';

const TOKEN_PARAM = 'token';

export function GuestNoteView() {
  const mounted = useMounted();
  const params = useSearchParams();
  const token = params.get(TOKEN_PARAM) ?? '';
  const replyIntent = params.has(GUEST_NOTE_REPLY_PARAM);
  if (!mounted) return <GuestNoteShell />;
  return (
    <GuestNoteShell>
      {token.length === GUEST_NOTE_LINK_TOKEN_LENGTH ? (
        <AsyncBoundary key={token}>
          <GuestNoteGate token={token} replyIntent={replyIntent} />
        </AsyncBoundary>
      ) : (
        <GuestNoteClosed title={GUEST_NOTE_VIEW_TEXT.missingTitle} />
      )}
    </GuestNoteShell>
  );
}
