'use client';

import { type MouseEvent, type PointerEvent, useRef } from 'react';

const PRESS_MS = 500;
const MOVE_LIMIT = 10;

export function useLongPress(onLongPress: () => void, onClick: () => void) {
  const timer = useRef<number | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const fired = useRef(false);

  const cancel = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };

  const fire = () => {
    cancel();
    fired.current = true;
    onLongPress();
  };

  return {
    onPointerDown: (event: PointerEvent) => {
      fired.current = false;
      if (event.button !== 0) return;
      start.current = { x: event.clientX, y: event.clientY };
      timer.current = window.setTimeout(fire, PRESS_MS);
    },
    onPointerMove: (event: PointerEvent) => {
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      if (Math.hypot(dx, dy) > MOVE_LIMIT) cancel();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      if (!fired.current) fire();
    },
    onClick: (event: MouseEvent) => {
      if (fired.current) {
        fired.current = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick();
    },
  };
}
