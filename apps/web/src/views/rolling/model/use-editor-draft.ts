import { type PointerEvent as ReactPointerEvent, type RefObject, useRef } from 'react';

import { PAPER_SIZE } from '@/entities/rolling-paper';

import { MAX_HEIGHT, MAX_WIDTH, MIN_HEIGHT, MIN_WIDTH } from './constants';
import { clamp, type PaperCamera } from './paper-camera';

export type DraftBox = { x: number; y: number; width: number; height: number };

type DraftOptions = {
  camera: PaperCamera;
  noteRef: RefObject<HTMLDivElement | null>;
  textRef: RefObject<HTMLTextAreaElement | null>;
  onSettle: (draft: DraftBox) => void;
};

export function useEditorDraft({ camera, noteRef, textRef, onSettle }: DraftOptions) {
  const draft = useRef<DraftBox>({ x: 0, y: 0, width: 0, height: 0 });
  const stopRef = useRef<(() => void) | null>(null);

  function paint() {
    const node = noteRef.current;
    if (!node) return;
    const { x, y, width, height } = draft.current;
    node.style.setProperty('--note-x', `${x}px`);
    node.style.setProperty('--note-y', `${y}px`);
    node.style.setProperty('--note-w', `${width}px`);
    node.style.setProperty('--note-h', `${height}px`);
  }

  function track(move: (event: PointerEvent) => void, finish: () => void) {
    stopRef.current?.();
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      stopRef.current = null;
      finish();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    stopRef.current = stop;
  }

  function startResize(event: ReactPointerEvent) {
    event.preventDefault();
    event.stopPropagation();
    const start = { ...draft.current, pointerX: event.clientX, pointerY: event.clientY };
    track(
      (move) => {
        const scale = camera.view.scale;
        draft.current.width = clamp(
          start.width + (move.clientX - start.pointerX) / scale,
          MIN_WIDTH,
          MAX_WIDTH,
        );
        draft.current.height = clamp(
          start.height + (move.clientY - start.pointerY) / scale,
          MIN_HEIGHT,
          MAX_HEIGHT,
        );
        paint();
      },
      () => onSettle({ ...draft.current }),
    );
  }

  function startDrag(event: ReactPointerEvent) {
    const target = event.target as Element;
    if (target.closest('textarea, button, [data-handle="editor-resize"]')) return;
    event.preventDefault();
    event.stopPropagation();
    const start = { ...draft.current, pointerX: event.clientX, pointerY: event.clientY };
    noteRef.current?.toggleAttribute('data-dragging', true);
    track(
      (move) => {
        const scale = camera.view.scale;
        draft.current.x = clamp(
          start.x + (move.clientX - start.pointerX) / scale,
          0,
          PAPER_SIZE.width - draft.current.width,
        );
        draft.current.y = clamp(
          start.y + (move.clientY - start.pointerY) / scale,
          0,
          PAPER_SIZE.height - draft.current.height,
        );
        paint();
      },
      () => {
        noteRef.current?.toggleAttribute('data-dragging', false);
        textRef.current?.focus({ preventScroll: true });
        onSettle({ ...draft.current });
      },
    );
  }

  return {
    draft,
    reset: (box: DraftBox) => {
      draft.current = { ...box };
    },
    startResize,
    startDrag,
    stop: () => stopRef.current?.(),
  };
}
