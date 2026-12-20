import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import {
  MAX_HEIGHT,
  MAX_WIDTH,
  MIN_HEIGHT,
  MIN_WIDTH,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  SNAP_DEGREES,
} from './constants';
import { placeNode } from './note-placement';
import { clamp, type PaperCamera } from './paper-camera';
import type { PointerGesture } from './viewport-gesture';

const clampX = (x: number) => clamp(x, 0, PAPER_SIZE.width - NOTE_WIDTH);

const clampY = (y: number) => clamp(y, 0, PAPER_SIZE.height - NOTE_HEIGHT);

type MovePoint = { clientX: number; clientY: number; shiftKey: boolean };

function rotatedTilt(node: HTMLElement, point: MovePoint) {
  const box = node.getBoundingClientRect();
  const angle =
    (Math.atan2(
      point.clientY - (box.top + box.height / 2),
      point.clientX - (box.left + box.width / 2),
    ) *
      180) /
      Math.PI +
    90;
  const tilt = ((angle + 540) % 360) - 180;
  return point.shiftKey ? Math.round(tilt / SNAP_DEGREES) * SNAP_DEGREES : Math.round(tilt);
}

type Size = { width: number; height: number };

function resizedSize(
  current: PointerGesture,
  cos: number,
  sin: number,
  deltaX: number,
  deltaY: number,
) {
  return {
    width: clamp(current.width + deltaX * cos + deltaY * sin, MIN_WIDTH, MAX_WIDTH),
    height: clamp(current.height + deltaY * cos - deltaX * sin, MIN_HEIGHT, MAX_HEIGHT),
  };
}

function resizedPosition(
  current: PointerGesture,
  cos: number,
  sin: number,
  size: Size,
  shown: number,
) {
  const halfWidth = (size.width - current.width) / 2;
  const halfHeight = (shown - (current.shownHeight ?? current.height)) / 2;
  return {
    x: clamp(
      current.originX + halfWidth * cos - halfHeight * sin - halfWidth,
      0,
      PAPER_SIZE.width - size.width,
    ),
    y: clamp(
      current.originY + halfWidth * sin + halfHeight * cos - halfHeight,
      0,
      PAPER_SIZE.height - shown,
    ),
  };
}

function resizeNote(current: PointerGesture, note: RollingNote, deltaX: number, deltaY: number) {
  const radian = ((note.tilt ?? 0) * Math.PI) / 180;
  const cos = Math.cos(radian);
  const sin = Math.sin(radian);
  const size = resizedSize(current, cos, sin, deltaX, deltaY);
  Object.assign(note, size);
  placeNode(current.node, note);
  const shown = current.node?.offsetHeight || size.height;
  Object.assign(note, resizedPosition(current, cos, sin, size, shown));
  placeNode(current.node, note);
}

export function moveGesture(
  current: PointerGesture,
  point: MovePoint,
  deltaX: number,
  deltaY: number,
  camera: PaperCamera,
) {
  const { note, node } = current;
  const scale = camera.view.scale;
  if (current.type === 'resize' && note) {
    resizeNote(current, note, deltaX / scale, deltaY / scale);
    return;
  }
  if (current.type === 'rotate' && note && node) {
    note.tilt = rotatedTilt(node, point);
    placeNode(node, note);
    return;
  }
  if (current.type === 'drag' && note) {
    note.x = clampX(current.originX + deltaX / scale);
    note.y = clampY(current.originY + deltaY / scale);
    placeNode(node, note);
    node?.toggleAttribute('data-dragging', true);
    return;
  }
  camera.set({ x: current.originX + deltaX, y: current.originY + deltaY });
}
