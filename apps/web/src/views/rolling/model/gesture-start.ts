import { NOTE_DEFAULT_HEIGHT, NOTE_WIDTH } from './constants';
import type { CameraView } from './paper-camera';
import type { PaperState } from './use-paper-state';
import { findNoteOf, type PointerGesture } from './viewport-gesture';

type StartPoint = { clientX: number; clientY: number };

export function startGesture(
  target: Element,
  point: StartPoint,
  state: PaperState,
  view: CameraView,
): PointerGesture {
  const node = target.closest<HTMLElement>('[data-id]');
  const found = findNoteOf(state.notes, node);
  const note = found ? { ...found } : null;
  const handle = target.closest('[data-handle]')?.getAttribute('data-handle');
  const own = Boolean(note?.mine);
  const movable = own || Boolean(note && state.access.mine);
  let type: 'drag' | 'pan' | 'resize' | 'rotate' = movable ? 'drag' : 'pan';
  if (handle && note && state.selected === note.id) {
    if (handle === 'rotate' && movable) type = 'rotate';
    if (handle === 'resize' && own) type = 'resize';
  }
  const origin = type === 'pan' || !note ? view : note;
  return {
    type,
    note,
    node,
    target,
    startX: point.clientX,
    startY: point.clientY,
    originX: origin.x,
    originY: origin.y,
    width: note?.width ?? NOTE_WIDTH,
    height: note?.height ?? NOTE_DEFAULT_HEIGHT,
    shownHeight: node?.offsetHeight || undefined,
    moved: false,
  };
}
