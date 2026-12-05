import { useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';

export function useNoteSelection() {
  const [selected, setSelected] = useState<string | null>(null);
  const [selectBar, setSelectBar] = useState(false);

  function select(note: RollingNote | null) {
    setSelected(note?.id ?? null);
    setSelectBar(Boolean(note && note.author === readUser().name));
  }

  return { selected, selectBar, setSelectBar, select };
}
