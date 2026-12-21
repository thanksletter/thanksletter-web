'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';
import { useEffect, useState } from 'react';

import {
  receivedLetter,
  receivedSearchQuery,
  sentLetter,
  sentSearchQuery,
} from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

const SEARCH_DELAY_MS = 300;
const KEYWORD_LIMIT = 50;
const UNSUPPORTED_STATUSES = [400, 404];

export const keywordOf = (value: string) =>
  Array.from(value.trim()).slice(0, KEYWORD_LIMIT).join('');

function useSettled(value: string) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return settled;
}

export function useLetterSearch(receivedInput: string, sentInput: string) {
  const [unsupported, setUnsupported] = useState(false);
  const userId = readUserId();
  const receivedKeyword = keywordOf(useSettled(receivedInput));
  const sentKeyword = keywordOf(useSettled(sentInput));
  const received = useInfiniteQuery({
    ...receivedSearchQuery(userId, receivedKeyword),
    enabled: receivedKeyword !== '' && !unsupported,
  });
  const sent = useInfiniteQuery({
    ...sentSearchQuery(userId, sentKeyword),
    enabled: sentKeyword !== '' && !unsupported,
  });
  const missing = [received.error, sent.error].some((error) =>
    UNSUPPORTED_STATUSES.includes(readErrorStatus(error) ?? 0),
  );
  if (missing && !unsupported) setUnsupported(true);
  const userName = readUser().name;

  const stateOf = (input: string, keyword: string, pages: typeof received | typeof sent) => {
    const active = !unsupported && keywordOf(input) !== '';
    const waiting = keywordOf(input) !== keyword;
    const failed = pages.isError && !pages.isFetchNextPageError;
    return {
      active,
      loading: active && !failed && (waiting || pages.isPending),
      failed: active && !waiting && failed,
      done: active && !waiting && pages.isSuccess,
      retry: () => void pages.refetch(),
    };
  };

  return {
    unsupported,
    received: {
      ...stateOf(receivedInput, receivedKeyword, received),
      pages: received,
      letters: (received.data?.pages.flat() ?? []).map(receivedLetter),
    },
    sent: {
      ...stateOf(sentInput, sentKeyword, sent),
      pages: sent,
      letters: (sent.data?.pages.flat() ?? []).map((note) => sentLetter(note, userName)),
    },
  };
}
