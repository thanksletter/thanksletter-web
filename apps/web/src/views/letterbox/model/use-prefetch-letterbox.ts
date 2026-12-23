'use client';

import { usePrefetchInfiniteQuery } from '@tanstack/react-query';

import { receivedQuery, sentGuestNoteQuery, sentQuery, trashQuery } from '@/entities/letter';
import { readUserId, readUserSeq } from '@/entities/user';

export function usePrefetchLetterbox() {
  const userId = readUserId();
  usePrefetchInfiniteQuery(receivedQuery(userId));
  usePrefetchInfiniteQuery(sentQuery(userId));
  usePrefetchInfiniteQuery(sentGuestNoteQuery(String(readUserSeq())));
  usePrefetchInfiniteQuery(trashQuery(userId));
}
