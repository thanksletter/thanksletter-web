'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { receivedLetter, receivedQuery } from '@/entities/letter';
import { readUserId } from '@/entities/user';

import { collectAll } from './letterbox';

export function useLetterboxData() {
  const [localData, setLocalData] = useState(collectAll);
  const pages = useSuspenseInfiniteQuery(receivedQuery(readUserId()));
  const received = pages.data.pages.flat().map(receivedLetter);
  const data = { ...localData, received };
  const refresh = () => setLocalData(collectAll());
  return { data, pages, refresh };
}
