import { useState } from 'react';

import { type NoteSize, type NoteStyle } from './constants';

export function useNoteFields() {
  const [text, setText] = useState('');
  const [color, setColor] = useState('yellow');
  const [style, setStyle] = useState<NoteStyle>('note');
  const [size, setSize] = useState<NoteSize>('m');

  return { text, setText, color, setColor, style, setStyle, size, setSize };
}

export type NoteFields = ReturnType<typeof useNoteFields>;
