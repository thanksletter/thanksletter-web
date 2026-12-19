'use client';

import { useInfiniteQuery, useQuery, useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';

import {
  draftQuery,
  receivedLetter,
  receivedQuery,
  sentLetter,
  sentQuery,
  trashQuery,
} from '@/entities/letter';
import { readUser, readUserId, readUserSeq } from '@/entities/user';

import { collectAll, draftItemOf } from './letterbox';

export function useLetterboxData() {
  const [localData, setLocalData] = useState(collectAll);
  const pages = useSuspenseInfiniteQuery(receivedQuery(readUserId()));
  const sentPages = useSuspenseInfiniteQuery(sentQuery(readUserId()));
  const userSeq = readUserSeq();
  const drafts = draftItemOf(
    useQuery({ ...draftQuery(String(userSeq)), enabled: userSeq !== undefined }).data,
  );
  const trash = useInfiniteQuery(trashQuery(readUserId()));
  const trashPages = trash.data?.pages ?? [];
  const trashCount = trashPages.flat().length;
  const received = pages.data.pages.flat().map(receivedLetter);
  const userName = readUser().name;
  const sent = sentPages.data.pages.flat().map((note) => sentLetter(note, userName));
  const data = { ...localData, received, sent, drafts, trashCount, trashMore: trash.hasNextPage };
  const refresh = () => setLocalData(collectAll());
  return { data, pages, sentPages, refresh };
}
