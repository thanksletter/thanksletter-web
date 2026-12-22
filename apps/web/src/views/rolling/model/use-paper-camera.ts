import { useCallback, useEffect, useRef, useState } from 'react';

import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import { MOBILE_MIN_FIT, NOTE_HEIGHT, NOTE_WIDTH } from './constants';
import { type CameraView, MIN_SCALE, PaperCamera } from './paper-camera';

const FIT_MARGIN = 60;
const MAX_FIT = 1.1;
const MOBILE_WIDTH = 600;
const START_MIN_FIT = 0.45;
const PAPER_CENTER = { x: PAPER_SIZE.width / 2, y: PAPER_SIZE.height / 2 };

type FitMode = 'start' | 'all';

function boundsOf(
  { x, y, tilt, width = NOTE_WIDTH, height: minHeight = NOTE_HEIGHT }: RollingNote,
  rendered = 0,
) {
  const height = rendered || minHeight;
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

type NoteBounds = ReturnType<typeof boundsOf>;

const centerDistance = ({ x, y }: { x: number; y: number }) =>
  Math.hypot(x - PAPER_CENTER.x, y - PAPER_CENTER.y);

export function usePaperCamera() {
  const [camera] = useState(() => new PaperCamera());
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const fittedRef = useRef<{ view: CameraView; mode: FitMode } | null>(null);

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

  function noteBounds(notes: RollingNote[]) {
    const rendered = (id: string) =>
      sheetRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.offsetHeight;
    return notes.map((note) => boundsOf(note, rendered(note.id)));
  }

  function showAll(bounds: NoteBounds[]) {
    const rect = camera.rect();
    const left = Math.min(...bounds.map((bound) => bound.left)) - FIT_MARGIN;
    const top = Math.min(...bounds.map((bound) => bound.top)) - FIT_MARGIN;
    const right = Math.max(...bounds.map((bound) => bound.right)) + FIT_MARGIN;
    const bottom = Math.max(...bounds.map((bound) => bound.bottom)) + FIT_MARGIN;
    const fitted = Math.min(MAX_FIT, rect.width / (right - left), rect.height / (bottom - top));
    const minFit = Math.round(rect.width) <= MOBILE_WIDTH ? MOBILE_MIN_FIT : MIN_SCALE;
    if (fitted < minFit) return false;
    camera.centerOn((left + right) / 2, (top + bottom) / 2, fitted);
    return true;
  }

  function showCenter(bounds: NoteBounds[]) {
    const rect = camera.rect();
    const scales = bounds
      .map(({ left, right, top, bottom }) => {
        const halfWidth = Math.max(PAPER_CENTER.x - left, right - PAPER_CENTER.x) + FIT_MARGIN;
        const halfHeight = Math.max(PAPER_CENTER.y - top, bottom - PAPER_CENTER.y) + FIT_MARGIN;
        return Math.min(rect.width / (halfWidth * 2), rect.height / (halfHeight * 2));
      })
      .filter((scale) => scale >= START_MIN_FIT);
    if (!scales.length) return false;
    camera.centerOn(PAPER_CENTER.x, PAPER_CENTER.y, Math.min(MAX_FIT, ...scales));
    return true;
  }

  function showNearest(bounds: NoteBounds[]) {
    const [nearest] = bounds
      .map(({ left, right, top, bottom }) => ({ x: (left + right) / 2, y: (top + bottom) / 2 }))
      .sort((one, other) => centerDistance(one) - centerDistance(other));
    if (nearest) camera.centerOn(nearest.x, nearest.y, MOBILE_MIN_FIT);
  }

  function moveTo(mode: FitMode, notes: RollingNote[]) {
    const bounds = noteBounds(notes);
    const steps = mode === 'start' ? [showCenter, showAll] : [showAll, showCenter];
    if (!bounds.length) camera.centerOn(PAPER_CENTER.x, PAPER_CENTER.y, 1);
    else if (!steps.some((show) => show(bounds))) showNearest(bounds);
    fittedRef.current = { view: camera.view, mode };
  }

  const start = (notes: RollingNote[]) => moveTo('start', notes);
  const fit = (notes: RollingNote[]) => moveTo('all', notes);

  // 화면을 맞춘 뒤 사용자가 직접 움직였으면 그 위치를 유지한다.
  function refit(notes: RollingNote[]) {
    const fitted = fittedRef.current;
    if (!fitted) return;
    const { x, y, scale } = camera.view;
    const { view, mode } = fitted;
    if (view.x === x && view.y === y && view.scale === scale) moveTo(mode, notes);
  }

  const bindViewport = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node;
  }, []);
  const bindSheet = useCallback((node: HTMLDivElement | null) => {
    sheetRef.current = node;
  }, []);
  const getViewport = useCallback(() => viewportRef.current, []);

  return { camera, bindViewport, bindSheet, getViewport, start, fit, refit };
}

export type PaperCameraApi = ReturnType<typeof usePaperCamera>;
