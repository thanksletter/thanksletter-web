import { type RollingNote } from '@/entities/rolling-paper';

export type PointerGesture = {
  type: 'drag' | 'pan' | 'resize' | 'rotate';
  note: RollingNote | null;
  node: HTMLElement | null;
  target: Element;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  width: number;
  height: number;
  shownHeight?: number;
  moved: boolean;
};

export type Gesture = { type: 'pinch'; distance: number; scale: number } | PointerGesture;

export type PointerPoint = { x: number; y: number };

export const IGNORED =
  "[data-ref='editor-note'], [data-ref='zoom'], [data-ref='coach'], [data-ref='welcome']";

export function capture(element: HTMLElement, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
    return true;
  } catch {
    return false;
  }
}

export const findNoteOf = (notes: RollingNote[], node: Element | null) =>
  node ? (notes.find((item) => item.id === node.getAttribute('data-id')) ?? null) : null;
