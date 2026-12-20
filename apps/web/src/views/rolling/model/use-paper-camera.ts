import { useCallback, useEffect, useRef, useState } from 'react';

import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import { MOBILE_MIN_FIT, NOTE_HEIGHT, NOTE_WIDTH } from './constants';
import { type CameraView, PaperCamera } from './paper-camera';

const FIT_MARGIN = 60;
const MAX_FIT = 1.1;
const MOBILE_WIDTH = 600;

function boundsOf(
  { x, y, tilt, width = NOTE_WIDTH, height: minHeight = NOTE_HEIGHT }: RollingNote,
  rendered = 0,
) {
  const height = Math.max(minHeight, rendered);
  const radian = ((tilt ?? 0) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radian));
  const sin = Math.abs(Math.sin(radian));
  const halfWidth = (width * cos + height * sin) / 2;
  const halfHeight = (width * sin + height * cos) / 2;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  return {
    left: centerX - halfWidth,
    right: centerX + halfWidth,
    top: centerY - halfHeight,
    bottom: centerY + halfHeight,
  };
}

export function usePaperCamera() {
  const [camera] = useState(() => new PaperCamera());
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const fittedRef = useRef<CameraView | null>(null);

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

  function centerNotes(notes: RollingNote[]) {
    const rect = camera.rect();
    if (!notes.length) {
      camera.centerOn(PAPER_SIZE.width / 2, PAPER_SIZE.height / 2, 1);
      return;
    }
    const rendered = (id: string) =>
      sheetRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.offsetHeight;
    const bounds = notes.map((note) => boundsOf(note, rendered(note.id)));
    const left = Math.min(...bounds.map((bound) => bound.left)) - FIT_MARGIN;
    const top = Math.min(...bounds.map((bound) => bound.top)) - FIT_MARGIN;
    const right = Math.max(...bounds.map((bound) => bound.right)) + FIT_MARGIN;
    const bottom = Math.max(...bounds.map((bound) => bound.bottom)) + FIT_MARGIN;
    const fitted = Math.min(MAX_FIT, rect.width / (right - left), rect.height / (bottom - top));
    const scale =
      Math.round(rect.width) <= MOBILE_WIDTH ? Math.max(fitted, MOBILE_MIN_FIT) : fitted;
    camera.centerOn((left + right) / 2, (top + bottom) / 2, scale);
  }

  function fit(notes: RollingNote[]) {
    centerNotes(notes);
    fittedRef.current = camera.view;
  }

  // 화면을 맞춘 뒤 사용자가 직접 움직였으면 그 위치를 유지한다.
  function refit(notes: RollingNote[]) {
    const fitted = fittedRef.current;
    const { x, y, scale } = camera.view;
    if (fitted?.x === x && fitted.y === y && fitted.scale === scale) fit(notes);
  }

  const bindViewport = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node;
  }, []);
  const bindSheet = useCallback((node: HTMLDivElement | null) => {
    sheetRef.current = node;
  }, []);
  const getViewport = useCallback(() => viewportRef.current, []);

  return { camera, bindViewport, bindSheet, getViewport, fit, refit };
}

export type PaperCameraApi = ReturnType<typeof usePaperCamera>;
