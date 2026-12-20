import { readErrorMessage } from '@thanksletter/api';
import { type PointerEvent as ReactPointerEvent, useRef } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { usePlaceNote } from '@/features/edit-note';

import { TAP_DISTANCE } from './constants';
import { moveGesture } from './gesture-move';
import { startGesture } from './gesture-start';
import { placeNode } from './note-placement';
import type { PaperCamera } from './paper-camera';
import type { NoteActions } from './use-note-actions';
import type { PaperState } from './use-paper-state';
import { capture, type Gesture, IGNORED, type PointerPoint } from './viewport-gesture';

type PointerDeps = {
  camera: PaperCamera;
  state: PaperState;
  actions: NoteActions;
  notify: (text: string) => void;
};

export function usePointerGestures({ camera, state, actions, notify }: PointerDeps) {
  const pointers = useRef(new Map<number, PointerPoint>());
  const gesture = useRef<Gesture | null>(null);
  const tappedNote = useRef(false);
  const placeNote = usePlaceNote();

  function place(note: RollingNote) {
    const before = state.paper.find((item) => item.id === note.id);
    if (!before) return;
    placeNote.mutate(
      { paperKey: state.owner, before, note },
      { onError: (error) => notify(readErrorMessage(error)) },
    );
  }

  function cancelMove() {
    const current = gesture.current;
    if (!current || current.type === 'pinch' || current.type === 'pan' || !current.moved) return;
    const original = state.notes.find((item) => item.id === current.note?.id);
    if (original) placeNode(current.node, original);
    current.node?.toggleAttribute('data-dragging', false);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if (target.closest(IGNORED)) return;
    capture(event.currentTarget, event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      if (!first || !second) return;
      cancelMove();
      gesture.current = {
        type: 'pinch',
        distance: Math.hypot(first.x - second.x, first.y - second.y),
        scale: camera.view.scale,
      };
      return;
    }
    gesture.current = startGesture(target, event, state, camera.view);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const current = gesture.current;
    if (!current) return;
    if (current.type === 'pinch') {
      const [first, second] = [...pointers.current.values()];
      if (!first || !second) return;
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      camera.zoomAt(
        (current.scale * distance) / current.distance,
        (first.x + second.x) / 2,
        (first.y + second.y) / 2,
      );
      return;
    }
    const deltaX = event.clientX - current.startX;
    const deltaY = event.clientY - current.startY;
    if (Math.hypot(deltaX, deltaY) > TAP_DISTANCE) current.moved = true;
    if (!current.moved) return;
    moveGesture(current, event, deltaX, deltaY, camera);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    const current = gesture.current;
    if (pointers.current.size > 0) return;
    gesture.current = null;
    if (!current || current.type === 'pinch') return;
    tappedNote.current = Boolean(current.note);
    const { note } = current;
    if (current.type !== 'pan' && current.moved && note) {
      current.node?.toggleAttribute('data-dragging', false);
      place(note);
      return;
    }
    if (current.moved) return;
    if (note) {
      const original = state.notes.find((item) => item.id === note.id);
      if (original) actions.tap(original, current.target);
      return;
    }
    state.select(null);
  }

  return { tappedNote, onPointerDown, onPointerMove, onPointerUp };
}
