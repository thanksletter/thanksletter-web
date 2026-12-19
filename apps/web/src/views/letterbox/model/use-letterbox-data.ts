'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { receivedLetter, receivedQuery, sentLetter, sentQuery } from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

import { collectAll } from './letterbox';

export function useLetterboxData() {
  const [localData, setLocalData] = useState(collectAll);
  const pages = useSuspenseInfiniteQuery(receivedQuery(readUserId()));
  const sentPages = useSuspenseInfiniteQuery(sentQuery(readUserId()));
  const received = pages.data.pages.flat().map(receivedLetter);
  const userName = readUser().name;
  const sent = [
    ...localData.sent,
    ...sentPages.data.pages.flat().map((note) => sentLetter(note, userName)),
  ];
  const data = { ...localData, received, sent };
  const refresh = () => setLocalData(collectAll());
  return { data, pages, sentPages, refresh };
}
