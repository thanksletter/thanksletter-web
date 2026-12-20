'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  cachedPapers,
  deletePaper,
  leavePaper,
  type ListedPaper,
  restorePaper,
  setPapers,
} from '@/entities/rolling-paper';

type RemovedPaper = { paper: ListedPaper; index: number };

export function useDeleteRollingPaper(onChange: () => void) {
  const toast = useToast();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: ({ paper }: RemovedPaper) =>
      paper.owner ? deletePaper(paper.paperId) : leavePaper(paper.paperId),
    onSuccess: (_data, { paper }) =>
      setPapers(queryClient, (papers) => papers.filter((item) => item.key !== paper.key)),
  });

  const restore = useMutation({
    mutationFn: ({ paper }: RemovedPaper) => restorePaper(paper.paperId),
    onSuccess: (_data, { paper, index }) =>
      setPapers(queryClient, (papers) =>
        papers.some((item) => item.key === paper.key)
          ? papers
          : [...papers.slice(0, index), paper, ...papers.slice(index)],
      ),
  });

  return async (key: string) => {
    const papers = cachedPapers(queryClient);
    const index = papers.findIndex((item) => item.key === key);
    const paper = papers[index];
    if (!paper) return;
    const removed = { paper, index };
    try {
      await remove.mutateAsync(removed);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    onChange();
    if (!paper.owner) {
      toast.show('롤링 페이퍼에서 나갔어요.');
      return;
    }
    toast.show('롤링 페이퍼를 삭제했어요.', '되돌리기', () =>
      restore.mutate(removed, {
        onSuccess: () => {
          onChange();
          toast.show('롤링 페이퍼를 되돌렸어요.');
        },
        onError: (error) => toast.show(readErrorMessage(error)),
      }),
    );
  };
}
