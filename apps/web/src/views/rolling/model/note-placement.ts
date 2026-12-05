import type { CSSProperties } from 'react';

import type { RollingNote } from '@/entities/rolling-paper';

import { NOTE_DEFAULT_HEIGHT, NOTE_WIDTH } from './constants';

type NoteBox = Pick<RollingNote, 'x' | 'y' | 'tilt' | 'width' | 'height'>;

export function noteVars(note: NoteBox) {
  return {
    '--note-x': `${note.x}px`,
    '--note-y': `${note.y}px`,
    '--note-tilt': `${note.tilt ?? 0}deg`,
    '--note-w': `${note.width ?? NOTE_WIDTH}px`,
    '--note-h': `${note.height ?? NOTE_DEFAULT_HEIGHT}px`,
  };
}

export const noteStyle = (note: NoteBox) => noteVars(note) as CSSProperties;

export function placeNode(node: HTMLElement | null, note: NoteBox) {
  if (!node) return;
  Object.entries(noteVars(note)).forEach(([name, value]) => node.style.setProperty(name, value));
}
