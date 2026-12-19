'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { trashEntry, trashQuery } from '@/entities/letter';
import { readUserId } from '@/entities/user';
import { useRestoreLetter } from '@/features/restore-letter';
import { usePurge } from '@/features/trash-letter';

export function useTrash() {
  const pages = useSuspenseInfiniteQuery(trashQuery(readUserId()));
  const items = pages.data.pages.flat().map((note) => trashEntry(note));
  const { openPurge, purge } = usePurge(items.length);
  const restore = useRestoreLetter();

  return { items, pages, restore, openPurge, purge };
}
