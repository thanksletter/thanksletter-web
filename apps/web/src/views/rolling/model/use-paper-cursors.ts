import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { noteMutationKey, refreshPaper } from '@/entities/rolling-paper';
import { isSignedIn, myProfileQuery, readUser, readUserSeq } from '@/entities/user';

import { checkAccess } from './check-access';
import { CursorChannel, cursorChannelUrl } from './cursor-channel';
import { CursorSender } from './cursor-sender';
import {
  type CursorStyle,
  defaultCursorStyle,
  readCursorStyle,
  saveCursorStyle,
} from './cursor-style';
import {
  isNoteMutation,
  isNotesChanged,
  NOTE_RELOAD_DELAY,
  NOTES_CHANGED,
  RELOAD_RETRIES,
  RELOAD_RETRY_DELAY,
} from './note-sync';
import {
  applyCursorMessage,
  asksHello,
  cursorsByMember,
  NO_CURSORS,
  NO_TAB_CURSORS,
  pruneCursors,
  type RemoteCursors,
  type TabCursors,
} from './remote-cursors';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';

const PRUNE_INTERVAL = 5_000;
const HELLO_INTERVAL = 10_000;
const MOUSE = 'mouse';
const TOUCH_LINGER = 2_000;
const RECHECK_DELAY = 3_000;

const createTabId = () => Math.random().toString(36).slice(2, 12);

type CursorDeps = {
  cameraApi: PaperCameraApi;
  state: PaperState;
  active: boolean;
  onAccessLost: (paperKeys: string[]) => void;
};

export function usePaperCursors({ cameraApi, state, active, onAccessLost }: CursorDeps) {
  const queryClient = useQueryClient();
  const [cursors, setCursors] = useState<RemoteCursors>(NO_CURSORS);
  const [style, setStyleState] = useState<CursorStyle>(() =>
    readCursorStyle(defaultCursorStyle(readUserSeq())),
  );
  const styleRef = useRef(style);
  const senderRef = useRef<CursorSender | null>(null);
  const paperKey = state.stored?.key ?? null;
  const paperId = active && isSignedIn() ? (state.stored?.paperId ?? null) : null;
  const { camera, getViewport } = cameraApi;

  const reload = useEffectEvent(async () => {
    if (!paperKey) return null;
    await refreshPaper(queryClient, paperKey);
    return paperKey;
  });

  const confirmAccess = useEffectEvent(async () => {
    if (!paperKey) return { keys: [], access: 'signed-out' as const };
    const keys = [...new Set([paperKey, state.stored?.paperId ?? paperKey])];
    return { keys, access: await checkAccess(queryClient, paperKey) };
  });
  const loseAccess = useEffectEvent((keys: string[]) => onAccessLost(keys));
  const isCurrent = useEffectEvent((key: string) => key === state.stored?.key);
  const syncPaper = useEffectEvent((key: string) => state.syncNotes(key));

  useEffect(() => {
    const viewport = getViewport();
    if (!paperId || !viewport) return;
    let left = false;
    let checkCount = 0;
    let recheckTimer: ReturnType<typeof setTimeout> | undefined;
    const checkLatest = async () => {
      const check = ++checkCount;
      const result = await confirmAccess();
      return left || check !== checkCount ? null : result;
    };
    const confirm = async (): Promise<void> => {
      const result = await checkLatest();
      if (!result) return;
      const { keys, access } = result;
      if (access === 'lost') {
        loseAccess(keys);
        if (!isCurrent(keys[0])) return confirm();
      } else if (access === 'unknown') {
        recheckTimer = setTimeout(() => void confirm(), RECHECK_DELAY);
      } else if (access === 'open') {
        syncPaper(keys[0]);
        channel.resume();
      }
    };
    const recheckPaper = async () => {
      const result = await checkLatest();
      if (!result) return;
      const { keys, access } = result;
      if (access === 'lost') loseAccess(keys);
      else if (access === 'open') syncPaper(keys[0]);
    };
    let reloadTimer: ReturnType<typeof setTimeout> | undefined;
    let reloadWaiting = false;
    const isSavingNote = () => queryClient.isMutating({ mutationKey: noteMutationKey }) > 0;
    let reloadFailures = 0;
    let closed = false;
    const tryReload = () =>
      reload().then(
        (key) => {
          if (key && !closed) syncPaper(key);
          return true;
        },
        () => false,
      );
    const reloadNotes = async () => {
      const reloaded = isSavingNote() || (await tryReload());
      if (closed) return;
      reloadWaiting = isSavingNote();
      reloadFailures = reloaded || reloadFailures >= RELOAD_RETRIES ? 0 : reloadFailures + 1;
      if (reloadFailures > 0) queueReload(RELOAD_RETRY_DELAY);
    };
    const queueReload = (delay = NOTE_RELOAD_DELAY) => {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => void reloadNotes(), delay);
    };
    let known: TabCursors = NO_TAB_CURSORS;
    const tab = createTabId();
    const sender = new CursorSender(
      (payload) => channel.send({ ...payload, tab }),
      () => ({ name: readUser().name, ...styleRef.current }),
    );
    const channel = new CursorChannel(cursorChannelUrl(window.location.origin, paperId), {
      onRejected: () => void confirm(),
      onMessage: (message) => {
        if (isNotesChanged(message.payload)) {
          queueReload();
          return;
        }
        known = applyCursorMessage(known, message, Date.now());
        if (asksHello(message)) sender.hello();
        setCursors(cursorsByMember(known));
      },
      onOpen: () => {
        sender.hello(true);
        queueReload();
      },
      onConnectFailed: () => {
        void queryClient.prefetchQuery({ ...myProfileQuery(), staleTime: 0 });
        void recheckPaper();
      },
    });
    senderRef.current = sender;
    const touches = new Set<number>();
    let lingerTimer: ReturnType<typeof setTimeout> | undefined;
    let touchFrame = 0;
    let touchPoint: { x: number; y: number } | null = null;
    const sendPoint = (event: PointerEvent) =>
      sender.move(camera.toPaper(event.clientX, event.clientY));
    const sendTouch = () => {
      touchFrame = 0;
      if (touchPoint && touches.size === 1) sender.move(camera.toPaper(touchPoint.x, touchPoint.y));
    };
    const queueTouch = (event: PointerEvent) => {
      touchPoint = { x: event.clientX, y: event.clientY };
      if (touchFrame === 0) touchFrame = requestAnimationFrame(sendTouch);
    };
    const cancelTouch = () => {
      cancelAnimationFrame(touchFrame);
      touchFrame = 0;
      touchPoint = null;
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === MOUSE) return;
      clearTimeout(lingerTimer);
      touches.add(event.pointerId);
      if (touches.size === 1) {
        queueTouch(event);
        return;
      }
      cancelTouch();
      sender.stop();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === MOUSE) {
        clearTimeout(lingerTimer);
        sendPoint(event);
      } else if (touches.size === 1 && touches.has(event.pointerId)) queueTouch(event);
    };
    const onUp = (event: PointerEvent) => {
      if (!touches.has(event.pointerId)) return;
      if (touchFrame !== 0) {
        cancelAnimationFrame(touchFrame);
        sendTouch();
      }
      touches.delete(event.pointerId);
      if (touches.size > 0) return;
      touchPoint = null;
      lingerTimer = setTimeout(() => sender.leave(), TOUCH_LINGER);
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === MOUSE) sender.leave();
    };
    const onHide = () => sender.bye();
    const pruneTimer = setInterval(() => {
      const alive = pruneCursors(known, Date.now());
      if (alive === known) return;
      known = alive;
      setCursors(cursorsByMember(known));
    }, PRUNE_INTERVAL);
    const helloTimer = setInterval(() => sender.hello(), HELLO_INTERVAL);
    const stopNoteWatch = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== 'updated' || !isNoteMutation(event.mutation)) return;
      if (event.action.type === 'success' || event.action.type === 'error') {
        channel.send(NOTES_CHANGED);
      }
      if (!reloadWaiting || isSavingNote()) return;
      reloadWaiting = false;
      queueReload();
    });
    viewport.addEventListener('pointerdown', onDown);
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('pagehide', onHide);
    channel.open();
    return () => {
      left = true;
      clearTimeout(recheckTimer);
      viewport.removeEventListener('pointerdown', onDown);
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      clearTimeout(lingerTimer);
      cancelTouch();
      window.removeEventListener('pagehide', onHide);
      clearInterval(pruneTimer);
      clearInterval(helloTimer);
      closed = true;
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
