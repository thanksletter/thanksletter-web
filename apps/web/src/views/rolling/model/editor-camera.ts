import { EDITOR_MARGIN } from './constants';
import type { EditorSpace } from './editor-keyboard';
import type { PaperCamera } from './paper-camera';
import type { DraftBox } from './use-editor-draft';

export type EditorPoint = { x: number; y: number };

type ScreenBox = { width: number; height: number };

function visibleHeight(rect: DOMRect) {
  const screen = window.visualViewport;
  if (!screen) return rect.height;
  return Math.min(rect.height, screen.offsetTop + screen.height - rect.top);
}

export function editorBox(camera: PaperCamera): ScreenBox {
  const rect = camera.rect();
  return { width: rect.width, height: visibleHeight(rect) };
}

export function nudgeEditor(
  camera: PaperCamera,
  current: DraftBox,
  box: ScreenBox,
  space: EditorSpace,
) {
  const margin = EDITOR_MARGIN;
  const view = camera.view;
  const left = view.x + current.x * view.scale;
  const top = view.y + current.y * view.scale;
  const right = left + current.width * view.scale;
  const bottom = top + current.height * view.scale;
  let deltaX = 0;
  let deltaY = 0;
  if (left < margin) deltaX = margin - left;
  else if (right > box.width - margin) deltaX = box.width - margin - right;
  if (top < space.top + margin) deltaY = space.top + margin - top;
  else if (bottom > box.height - space.bottom) deltaY = box.height - space.bottom - bottom;
  camera.shift(deltaX, deltaY);
  camera.apply();
}

export function showEditor(
  camera: PaperCamera,
  current: DraftBox,
  client: EditorPoint | null,
  box: ScreenBox,
  space: EditorSpace,
) {
  camera.glide();
  const scale = Math.max(camera.view.scale, 1);
  if (client) {
    camera.zoomAt(scale, client.x, client.y);
  } else {
    camera.set({
      scale,
      x: box.width / 2 - (current.x + current.width / 2) * scale,
      y:
        space.top +
        (box.height - space.top - space.bottom) / 2 -
        (current.y + current.height / 2) * scale,
    });
  }
  nudgeEditor(camera, current, box, space);
}
