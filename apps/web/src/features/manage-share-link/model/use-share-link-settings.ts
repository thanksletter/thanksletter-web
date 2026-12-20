'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import {
  reissueShareToken,
  setPaper,
  shareLinkQuery,
  type StoredPaper,
  updateLinkStatus,
} from '@/entities/rolling-paper';

type LinkPaper = Pick<StoredPaper, 'key' | 'paperId'> & { shareToken: string };
type LinkMessage = { text: string; failed: boolean };

const NO_MESSAGE: LinkMessage = { text: '', failed: false };

export function useShareLinkSettings(stored: StoredPaper | null) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState(NO_MESSAGE);
  const paper: LinkPaper | null =
    stored?.owner && stored.shareToken ? { ...stored, shareToken: stored.shareToken } : null;

  const onError = (error: unknown) => setMessage({ text: readErrorMessage(error), failed: true });

  const status = useMutation({
    mutationFn: ({ target, open }: { target: LinkPaper; open: boolean }) =>
      updateLinkStatus(target.paperId, open),
    onMutate: ({ target }) =>
      queryClient.cancelQueries({ queryKey: shareLinkQuery(target.shareToken).queryKey }),
    onSuccess: async (_data, { target, open }) => {
      const { queryKey } = shareLinkQuery(target.shareToken);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, open);
      setMessage({ text: open ? '공유 링크를 열었어요.' : '공유 링크를 닫았어요.', failed: false });
    },
    onError,
  });

  const token = useMutation({
    mutationFn: (target: LinkPaper) => reissueShareToken(target.paperId),
    onMutate: (target) => ({
      open: queryClient.getQueryData(shareLinkQuery(target.shareToken).queryKey),
    }),
    onSuccess: (shareToken, target, { open }) => {
      if (open !== undefined) {
        queryClient.setQueryData(shareLinkQuery(shareToken).queryKey, open);
      }
      setPaper(queryClient, target.key, { shareToken });
      setMessage({ text: '링크를 재발급했어요. 새 링크를 복사해 보내 주세요.', failed: false });
    },
    onError,
  });

  const pending = status.isPending || token.isPending;

  function changeOpen(open: boolean) {
    if (paper && !pending) status.mutate({ target: paper, open });
  }

  function reissue() {
    if (paper && !pending) token.mutate(paper);
  }

  return {
    shareToken: paper?.shareToken ?? null,
    message,
    pending,
    changeOpen,
    reissue,
    clearMessage: () => setMessage(NO_MESSAGE),
  };
}

export type ShareLinkSettings = ReturnType<typeof useShareLinkSettings>;
