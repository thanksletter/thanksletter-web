'use client';

import { usePrefetchInfiniteQuery } from '@tanstack/react-query';

import { receivedQuery, sentQuery, trashQuery } from '@/entities/letter';
import { readUserId } from '@/entities/user';

export function usePrefetchLetterbox() {
  const userId = readUserId();
  usePrefetchInfiniteQuery(receivedQuery(userId));
  usePrefetchInfiniteQuery(sentQuery(userId));
  usePrefetchInfiniteQuery(trashQuery(userId));
}
