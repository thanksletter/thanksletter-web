import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import { CURSOR_OFFSET, NOTE_DEFAULT_HEIGHT, NOTE_HEIGHT, NOTE_WIDTH } from './constants';
import type { EditorPoint } from './editor-camera';
import { clamp } from './paper-camera';
import type { DraftBox } from './use-editor-draft';

export const draftStart = (point: EditorPoint, note: RollingNote | null): DraftBox => ({
  x: clamp(point.x - CURSOR_OFFSET, 0, PAPER_SIZE.width - NOTE_WIDTH),
  y: clamp(point.y - CURSOR_OFFSET, 0, PAPER_SIZE.height - NOTE_HEIGHT),
  width: note?.width ?? NOTE_WIDTH,
  height: note?.height ?? NOTE_DEFAULT_HEIGHT,
});
