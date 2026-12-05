import { useCallback, useEffect, useRef, useState } from 'react';

import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import { MOBILE_MIN_FIT, NOTE_HEIGHT, NOTE_WIDTH } from './constants';
import { PaperCamera } from './paper-camera';

const FIT_MARGIN = 60;
const MAX_FIT = 1.1;
const MOBILE_WIDTH = 600;

export function usePaperCamera() {
  const [camera] = useState(() => new PaperCamera());
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet) return;
    const detach = camera.attach(viewport, sheet);
    const onResize = () => camera.apply();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      detach();
    };
  }, [camera]);

  function fit(notes: RollingNote[]) {
    const rect = camera.rect();
    if (!notes.length) {
      camera.centerOn(PAPER_SIZE.width / 2, PAPER_SIZE.height / 2, 1);
      return;
    }
    const lefts = notes.map((note) => note.x);
    const tops = notes.map((note) => note.y);
    const left = Math.min(...lefts) - FIT_MARGIN;
    const top = Math.min(...tops) - FIT_MARGIN;
    const right = Math.max(...lefts) + NOTE_WIDTH + FIT_MARGIN;
    const bottom = Math.max(...tops) + NOTE_HEIGHT + FIT_MARGIN;
    const fitted = Math.min(MAX_FIT, rect.width / (right - left), rect.height / (bottom - top));
    const scale =
      Math.round(rect.width) <= MOBILE_WIDTH ? Math.max(fitted, MOBILE_MIN_FIT) : fitted;
    camera.centerOn((left + right) / 2, (top + bottom) / 2, scale);
  }

  const bindViewport = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node;
  }, []);
  const bindSheet = useCallback((node: HTMLDivElement | null) => {
    sheetRef.current = node;
  }, []);
  const getViewport = useCallback(() => viewportRef.current, []);

  return { camera, bindViewport, bindSheet, getViewport, fit };
}

export type PaperCameraApi = ReturnType<typeof usePaperCamera>;
