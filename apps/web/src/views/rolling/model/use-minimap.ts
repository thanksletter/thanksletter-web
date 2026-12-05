import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react';

import { PAPER_SIZE } from '@/entities/rolling-paper';

import { type CameraView, clamp, type PaperCamera } from './paper-camera';

const HIDE_DELAY = 2500;

export const percent = (value: number, total: number) => `${(value / total) * 100}%`;

export function useMinimap(camera: PaperCamera) {
  const mapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLSpanElement>(null);
  const status = useRef({ hover: false, dragging: false });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function scheduleHide() {
    clearTimeout(timer.current);
    if (status.current.hover || status.current.dragging) return;
    timer.current = setTimeout(() => {
      if (!status.current.hover && !status.current.dragging) {
        mapRef.current?.toggleAttribute('data-visible', false);
      }
    }, HIDE_DELAY);
  }

  const onView = useEffectEvent((view: CameraView) => {
    const frame = frameRef.current;
    if (frame) {
      const rect = camera.rect();
      frame.style.left = percent(-view.x / view.scale, PAPER_SIZE.width);
      frame.style.top = percent(-view.y / view.scale, PAPER_SIZE.height);
      frame.style.width = percent(rect.width / view.scale, PAPER_SIZE.width);
      frame.style.height = percent(rect.height / view.scale, PAPER_SIZE.height);
    }
    mapRef.current?.toggleAttribute('data-visible', true);
    scheduleHide();
  });

  useEffect(() => {
    const stop = camera.subscribe((view) => onView(view));
    return () => {
      stop();
      clearTimeout(timer.current);
    };
  }, [camera]);

  function moveFrom(event: ReactPointerEvent) {
    const box = mapRef.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((event.clientX - box.left) / box.width) * PAPER_SIZE.width;
    const y = ((event.clientY - box.top) / box.height) * PAPER_SIZE.height;
    camera.centerOn(clamp(x, 0, PAPER_SIZE.width), clamp(y, 0, PAPER_SIZE.height));
  }

  const bindMap = useCallback((node: HTMLDivElement | null) => {
    mapRef.current = node;
  }, []);
  const bindFrame = useCallback((node: HTMLSpanElement | null) => {
    frameRef.current = node;
  }, []);

  return {
    bindMap,
    bindFrame,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => {
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        status.current.dragging = true;
        moveFrom(event);
      },
      onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => {
        if (status.current.dragging) moveFrom(event);
      },
      onPointerUp: () => {
        status.current.dragging = false;
        scheduleHide();
      },
      onPointerEnter: () => {
        status.current.hover = true;
        clearTimeout(timer.current);
      },
      onPointerLeave: () => {
        status.current.hover = false;
        scheduleHide();
      },
    },
  };
}
