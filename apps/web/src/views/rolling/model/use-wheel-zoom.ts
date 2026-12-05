import { useEffect, useEffectEvent, useRef } from 'react';

import type { PaperCameraApi } from './use-paper-camera';

const GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'];

export function useWheelZoom({ camera, getViewport }: PaperCameraApi) {
  const safariScale = useRef(1);

  const onWheel = useEffectEvent((event: WheelEvent) => {
    const zoom = event.ctrlKey || event.metaKey;
    if (!zoom && (event.target as Element).closest('[data-ref="editor-text"]')) return;
    event.preventDefault();
    const view = camera.view;
    if (zoom) {
      camera.zoomAt(view.scale * Math.exp(-event.deltaY * 0.01), event.clientX, event.clientY);
      return;
    }
    camera.set({ x: view.x - event.deltaX, y: view.y - event.deltaY });
  });

  const onGesture = useEffectEvent((event: Event) => {
    event.preventDefault();
    const detail = event as Event & { scale?: number; clientX?: number; clientY?: number };
    if (event.type === 'gesturestart') safariScale.current = camera.view.scale;
    if (event.type === 'gesturechange') {
      camera.zoomAt(
        safariScale.current * (detail.scale ?? 1),
        detail.clientX ?? 0,
        detail.clientY ?? 0,
      );
    }
  });

  useEffect(() => {
    const viewport = getViewport();
    if (!viewport) return;
    const wheel = (event: WheelEvent) => onWheel(event);
    const touch = (event: Event) => onGesture(event);
    viewport.addEventListener('wheel', wheel, { passive: false });
    GESTURE_EVENTS.forEach((name) => viewport.addEventListener(name, touch));
    return () => {
      viewport.removeEventListener('wheel', wheel);
      GESTURE_EVENTS.forEach((name) => viewport.removeEventListener(name, touch));
    };
  }, [getViewport]);
}
