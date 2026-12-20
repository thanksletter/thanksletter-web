import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from 'react';

import { MINE } from '@/entities/rolling-paper';

import { movePaper } from './paper-order';

const MOVE_THRESHOLD = 6;
const TOUCH_HOLD_MS = 350;

type Drag = {
  key: string;
  pointerId: number;
  x: number;
  y: number;
  active: boolean;
  order: string[];
  hold?: ReturnType<typeof setTimeout>;
};

const keyAt = (x: number, y: number) =>
  document.elementFromPoint(x, y)?.closest('[data-paper-key]')?.getAttribute('data-paper-key');

export function useHubDrag(keys: string[], onDrop: (keys: string[]) => void) {
  const [preview, setPreview] = useState<string[] | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<Drag | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const skipClick = useRef(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const blockScroll = (event: TouchEvent) => {
      if (drag.current?.active) event.preventDefault();
    };
    grid.addEventListener('touchmove', blockScroll, { passive: false });
    return () => grid.removeEventListener('touchmove', blockScroll);
  }, []);

  useEffect(() => () => clearTimeout(drag.current?.hold), []);

  function start(current: Drag, target: Element) {
    current.active = true;
    target.setPointerCapture(current.pointerId);
    setDragging(current.key);
  }

  function end(commit: boolean) {
    const current = drag.current;
    drag.current = null;
    if (!current) return;
    clearTimeout(current.hold);
    if (!current.active) return;
    skipClick.current = true;
    setTimeout(() => (skipClick.current = false));
    setDragging(null);
    setPreview(null);
    if (commit && current.order.join() !== keys.join()) onDrop(current.order);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    const key = (event.target as Element)
      .closest('[data-paper-key]')
      ?.getAttribute('data-paper-key');
    if (!key || key === MINE || event.button !== 0) return;
    if ((event.target as Element).closest('[data-handle="hub-remove"]')) return;
    const current: Drag = {
      key,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      order: keys,
    };
    drag.current = current;
    if (event.pointerType === 'touch') {
      const target = event.currentTarget;
      current.hold = setTimeout(() => {
        if (drag.current === current) start(current, target);
      }, TOUCH_HOLD_MS);
    }
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointerId) return;
    if (!current.active) {
      const moved = Math.hypot(event.clientX - current.x, event.clientY - current.y);
      if (moved < MOVE_THRESHOLD) return;
      if (event.pointerType === 'touch') return end(false);
      start(current, event.currentTarget);
    }
    const over = keyAt(event.clientX, event.clientY);
    if (!over) return;
    const next = movePaper(current.order, current.key, over);
    if (next === current.order) return;
    current.order = next;
    setPreview(next);
  }

  function onClickCapture(event: MouseEvent<HTMLElement>) {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return {
    order: preview ?? keys,
    dragging,
    gridRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: () => end(true),
      onPointerCancel: () => end(false),
      onClickCapture,
      onContextMenu: (event: MouseEvent<HTMLElement>) => {
        if (drag.current) event.preventDefault();
      },
    },
  };
}
