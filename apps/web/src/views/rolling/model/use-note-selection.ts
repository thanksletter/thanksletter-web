import { useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';

export function useNoteSelection() {
  const [selected, setSelected] = useState<string | null>(null);
  const [selectBar, setSelectBar] = useState(false);

  function select(note: RollingNote | null) {
    setSelected(note?.id ?? null);
    setSelectBar(Boolean(note?.mine));
  }

  return { selected, selectBar, setSelectBar, select };
}
