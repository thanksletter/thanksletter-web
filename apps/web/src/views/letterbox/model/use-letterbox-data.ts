'use client';

import { useInfiniteQuery, useQuery, useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';

import {
  receivedLetter,
  receivedQuery,
  sentLetter,
  sentQuery,
  trashQuery,
  unreadCountQuery,
} from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

import { collectAll } from './letterbox';

export function useLetterboxData() {
  const [localData, setLocalData] = useState(collectAll);
  const pages = useSuspenseInfiniteQuery(receivedQuery(readUserId()));
  const sentPages = useSuspenseInfiniteQuery(sentQuery(readUserId()));
  const trash = useInfiniteQuery(trashQuery(readUserId()));
  const unread = useQuery(unreadCountQuery(readUserId()));
  const trashPages = trash.data?.pages ?? [];
  const trashCount = trashPages.flat().length;
  const received = pages.data.pages.flat().map(receivedLetter);
  const loadedUnread = received.filter((letter) => letter.status === 'unread').length;
  const userName = readUser().name;
  const sent = sentPages.data.pages.flat().map((note) => sentLetter(note, userName));
  const data = {
    ...localData,
    received,
    sent,
    unreadCount: unread.data ?? loadedUnread,
    trashCount,
    trashMore: trash.hasNextPage,
  };
  const refresh = () => setLocalData(collectAll());
  return { data, pages, sentPages, refresh };
}
