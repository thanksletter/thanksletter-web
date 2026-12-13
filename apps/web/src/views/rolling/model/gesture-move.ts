import { PAPER_SIZE } from '@/entities/rolling-paper';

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
    note.width = clamp(current.width + deltaX / scale, MIN_WIDTH, MAX_WIDTH);
    note.height = clamp(current.height + deltaY / scale, MIN_HEIGHT, MAX_HEIGHT);
    placeNode(node, note);
    return;
  }
  if (current.type === 'rotate' && note && node) {
    note.tilt = rotatedTilt(node, point);
    placeNode(node, note);
    return;
  }
  if (current.type === 'drag' && note) {
    note.x = clamp(current.originX + deltaX / scale, 0, PAPER_SIZE.width - NOTE_WIDTH);
    note.y = clamp(current.originY + deltaY / scale, 0, PAPER_SIZE.height - NOTE_HEIGHT);
    placeNode(node, note);
    node?.toggleAttribute('data-dragging', true);
    return;
  }
  camera.set({ x: current.originX + deltaX, y: current.originY + deltaY });
}
