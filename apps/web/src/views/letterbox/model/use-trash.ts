'use client';

import { useMemo, useState } from 'react';

import { useRestoreLetter } from '@/features/restore-letter';
import { usePurge } from '@/features/trash-letter';

import { collectTrash } from './trash';

export function useTrash() {
  const [version, setVersion] = useState(0);
  const items = useMemo(() => (version >= 0 ? collectTrash() : []), [version]);
  const refresh = () => setVersion((value) => value + 1);
  const { openPurge, purge } = usePurge(items.length, refresh);

  const restore = useRestoreLetter(refresh);

  return { items, restore, openPurge, purge };
}
