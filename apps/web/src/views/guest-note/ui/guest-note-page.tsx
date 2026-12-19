import { Suspense } from 'react';

import { GuestNoteShell } from './guest-note-shell';
import { GuestNoteView } from './guest-note-view';

export function GuestNotePage() {
  return (
    <Suspense fallback={<GuestNoteShell />}>
      <GuestNoteView />
    </Suspense>
  );
}
