import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useState } from 'react';

import { loadPaper } from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';

import { CursorChannel, cursorChannelUrl } from './cursor-channel';
import { CursorSender } from './cursor-sender';
import { isNoteMutation, isNotesChanged, NOTE_RELOAD_DELAY, NOTES_CHANGED } from './note-sync';
import { applyCursorMessage, NO_CURSORS, pruneCursors, type RemoteCursors } from './remote-cursors';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';

const PRUNE_INTERVAL = 5_000;
const MOUSE = 'mouse';

type CursorDeps = { cameraApi: PaperCameraApi; state: PaperState };

export function usePaperCursors({ cameraApi, state }: CursorDeps) {
  const queryClient = useQueryClient();
  const [cursors, setCursors] = useState<RemoteCursors>(NO_CURSORS);
  const paperKey = state.stored?.key ?? null;
  const paperId = state.access.group ? (state.stored?.paperId ?? null) : null;
  const { camera, getViewport } = cameraApi;

  const reload = useEffectEvent(async () => {
    if (!paperKey) return;
    await loadPaper(queryClient, paperKey);
    state.syncNotes(paperKey);
  });

  useEffect(() => {
    const viewport = getViewport();
    if (!paperId || !viewport) return;
    let reloadTimer: ReturnType<typeof setTimeout> | undefined;
    const channel = new CursorChannel(cursorChannelUrl(window.location.origin, paperId), {
      onMessage: (message) => {
        if (isNotesChanged(message.payload)) {
          clearTimeout(reloadTimer);
          reloadTimer = setTimeout(() => void reload(), NOTE_RELOAD_DELAY);
          return;
        }
        setCursors((current) => applyCursorMessage(current, message, Date.now()));
      },
      onReconnect: () => void reload(),
    });
    const sender = new CursorSender((payload) => channel.send(payload), readUser().name);
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === MOUSE) sender.move(camera.toPaper(event.clientX, event.clientY));
    };
    const onLeave = () => sender.leave();
    const pruneTimer = setInterval(
      () => setCursors((current) => pruneCursors(current, Date.now())),
      PRUNE_INTERVAL,
    );
    const stopNoteWatch = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== 'updated' || event.action.type !== 'success') return;
      if (isNoteMutation(event.mutation)) channel.send(NOTES_CHANGED);
    });
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerleave', onLeave);
    window.addEventListener('pagehide', onLeave);
    channel.open();
    return () => {
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pagehide', onLeave);
      clearInterval(pruneTimer);
      clearTimeout(reloadTimer);
      stopNoteWatch();
      sender.leave();
      channel.close();
      setCursors(NO_CURSORS);
    };
  }, [paperId, camera, getViewport, queryClient]);

  return { cursors };
}

export type PaperCursors = ReturnType<typeof usePaperCursors>;
