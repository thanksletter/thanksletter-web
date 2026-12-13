'use client';

import { type RefObject, useEffect } from 'react';

const DRAG_DISTANCE = 6;

export function useScrollSideways(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const drag = { startX: 0, scrollLeft: 0, moved: false, active: false };

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      list.scrollLeft += event.deltaY;
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      Object.assign(drag, {
        startX: event.clientX,
        scrollLeft: list.scrollLeft,
        moved: false,
        active: true,
      });
    };
    const onMove = (event: PointerEvent) => {
      if (!drag.active) return;
      const delta = event.clientX - drag.startX;
      if (Math.abs(delta) > DRAG_DISTANCE) drag.moved = true;
      if (drag.moved) list.scrollLeft = drag.scrollLeft - delta;
    };
    const onUp = () => {
      drag.active = false;
    };
    const onClick = (event: MouseEvent) => {
      if (!drag.moved) return;
      drag.moved = false;
      event.preventDefault();
      event.stopPropagation();
    };

    list.addEventListener('wheel', onWheel, { passive: false });
    list.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    list.addEventListener('click', onClick, { capture: true });
    return () => {
      list.removeEventListener('wheel', onWheel);
      list.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      list.removeEventListener('click', onClick, { capture: true });
    };
  }, [ref]);
}
