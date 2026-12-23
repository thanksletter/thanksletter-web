'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { sentGuestNoteQuery, type SentGuestNoteSummary } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { useDeleteGuestNote } from '@/features/delete-guest-note';

export function useGuestLink() {
  const pages = useInfiniteQuery(sentGuestNoteQuery(String(readUserSeq())));
  const { openDelete, dialog: deleteDialog } = useDeleteGuestNote();
  const [selected, setSelected] = useState<SentGuestNoteSummary | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const notes = pages.data?.pages.flat() ?? [];

  return {
    notes,
    empty: pages.isSuccess && notes.length === 0,
    failed: pages.isError && !pages.data,
    retry: () => void pages.refetch(),
    hasMore: pages.hasNextPage,
    loadingMore: pages.isFetching,
    loadMore: () => void pages.fetchNextPage({ cancelRefetch: false }),
    selected,
    manageOpen,
    openManage: (note: SentGuestNoteSummary) => {
      setSelected(note);
      setManageOpen(true);
    },
    closeManage: () => setManageOpen(false),
    askDelete: () => {
      if (!selected) return;
      setManageOpen(false);
      openDelete(selected.guestNoteSeq);
    },
    deleteDialog,
  };
}
