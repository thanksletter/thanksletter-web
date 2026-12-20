'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorStatus } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useEffectEvent } from 'react';

import { fetchReceivedLetter, fetchSentLetter, noteKeys } from '@/entities/letter';
import { readUserId } from '@/entities/user';

import type { Selection } from './letterbox';
import { useRefreshBoxes } from './use-refresh-boxes';

const NOT_FOUND = 404;

type DetailOptions = {
  selection: Selection | null;
  userName: string;
  closeDetail: () => void;
};

export function useLetterDetail({ selection, userName, closeDetail }: DetailOptions) {
  const toast = useToast();
  const client = useQueryClient();
  const refreshBoxes = useRefreshBoxes();
  const kind = selection?.kind ?? null;
  const code = selection?.code ?? '';
  const queryKey = noteKeys.detail(readUserId(), kind, code, userName);
  const { data, error, errorUpdateCount, refetch } = useQuery({
    queryKey,
    enabled: Boolean(code),
    queryFn: ({ signal }) =>
      kind === 'sent'
        ? fetchSentLetter(code, userName, signal)
        : fetchReceivedLetter(code, userName, signal),
  });
  const missing = Boolean(code) && readErrorStatus(error) === NOT_FOUND;

  return {
    current: code ? (data ?? null) : null,
    missing,
    failed: Boolean(code) && !data && !missing && errorUpdateCount > 0,
    retry: () => void refetch({ cancelRefetch: false }),
    discard: () => {
      closeDetail();
      client.removeQueries({ queryKey, exact: true });
      if (kind) void refreshBoxes(kind);
      toast.show('열 수 없는 편지예요.');
    },
  };
}

export function useDiscardMissing(missing: boolean, discard: () => void) {
  const onMissing = useEffectEvent(discard);
  useEffect(() => {
    if (missing) onMissing();
  }, [missing]);
}
