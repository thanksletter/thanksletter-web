import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { loadPaper } from '@/entities/rolling-paper';
import { readUser, readUserSeq } from '@/entities/user';

import { CursorChannel, cursorChannelUrl } from './cursor-channel';
import { CursorSender } from './cursor-sender';
import {
  type CursorStyle,
  defaultCursorStyle,
  readCursorStyle,
  saveCursorStyle,
} from './cursor-style';
import { isNoteMutation, isNotesChanged, NOTE_RELOAD_DELAY, NOTES_CHANGED } from './note-sync';
import { applyCursorMessage, NO_CURSORS, pruneCursors, type RemoteCursors } from './remote-cursors';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';

const PRUNE_INTERVAL = 5_000;
const HELLO_INTERVAL = 10_000;
const MOUSE = 'mouse';

type CursorDeps = { cameraApi: PaperCameraApi; state: PaperState };

export function usePaperCursors({ cameraApi, state }: CursorDeps) {
  const queryClient = useQueryClient();
  const [cursors, setCursors] = useState<RemoteCursors>(NO_CURSORS);
  const [style, setStyleState] = useState<CursorStyle>(() =>
    readCursorStyle(defaultCursorStyle(readUserSeq())),
  );
  const styleRef = useRef(style);
  const senderRef = useRef<CursorSender | null>(null);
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
    let known: RemoteCursors = NO_CURSORS;
    const sender = new CursorSender(
      (payload) => channel.send(payload),
      () => ({ name: readUser().name, ...styleRef.current }),
    );
    const channel = new CursorChannel(cursorChannelUrl(window.location.origin, paperId), {
      onMessage: (message) => {
        if (isNotesChanged(message.payload)) {
          clearTimeout(reloadTimer);
          reloadTimer = setTimeout(() => void reload(), NOTE_RELOAD_DELAY);
          return;
        }
        const next = applyCursorMessage(known, message, Date.now());
        if (next.has(message.userSeq) && !known.has(message.userSeq)) sender.hello();
        known = next;
        setCursors(next);
      },
      onOpen: () => sender.hello(),
      onReconnect: () => void reload(),
    });
    senderRef.current = sender;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === MOUSE) sender.move(camera.toPaper(event.clientX, event.clientY));
    };
    const onLeave = () => sender.leave();
    const onHide = () => sender.bye();
    const pruneTimer = setInterval(() => {
      known = pruneCursors(known, Date.now());
      setCursors(known);
    }, PRUNE_INTERVAL);
    const helloTimer = setInterval(() => sender.hello(), HELLO_INTERVAL);
    const stopNoteWatch = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== 'updated' || event.action.type !== 'success') return;
      if (isNoteMutation(event.mutation)) channel.send(NOTES_CHANGED);
    });
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerleave', onLeave);
    window.addEventListener('pagehide', onHide);
    channel.open();
    return () => {
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pagehide', onHide);
      clearInterval(pruneTimer);
      clearInterval(helloTimer);
      clearTimeout(reloadTimer);
      stopNoteWatch();
      sender.bye();
      senderRef.current = null;
      channel.close();
      setCursors(NO_CURSORS);
    };
  }, [paperId, camera, getViewport, queryClient]);

  const setStyle = (next: CursorStyle) => {
    styleRef.current = next;
    setStyleState(next);
    saveCursorStyle(next);
    senderRef.current?.restyle();
  };

  return { live: paperId !== null, cursors, style, setStyle };
}

export type PaperCursors = ReturnType<typeof usePaperCursors>;
