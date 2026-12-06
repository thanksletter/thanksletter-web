'use client';

import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  deletePaper,
  relistPaper,
  restorePaper,
  storedPaper,
  unlistPaper,
} from '@/entities/rolling-paper';

export function useDeleteRollingPaper(onChange: () => void) {
  const toast = useToast();

  async function restore(key: string, paperId: string, index: number) {
    try {
      await restorePaper(paperId);
      relistPaper(key, index);
      onChange();
      toast.show('롤링 페이퍼를 되돌렸어요.');
    } catch (error) {
      toast.show(readErrorMessage(error));
    }
  }

  return async (key: string) => {
    const paper = storedPaper(key);
    if (!paper) return;
    try {
      await deletePaper(paper.paperId);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return;
    }
    const index = unlistPaper(key);
    onChange();
    toast.show('롤링 페이퍼를 삭제했어요.', '되돌리기', () => {
      void restore(key, paper.paperId, index);
    });
  };
}
