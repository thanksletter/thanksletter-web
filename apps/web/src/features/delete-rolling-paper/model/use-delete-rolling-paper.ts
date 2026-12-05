'use client';

import { useToast } from '@thanksletter/ui/toast';

import {
  removeGroup,
  restoreGroup,
  type RollingGroup,
  setMineHidden,
} from '@/entities/rolling-paper';

export function useDeleteRollingPaper(onChange: () => void) {
  const toast = useToast();
  return (group?: RollingGroup | null) => {
    const removed = group ? removeGroup(group.id) : null;
    if (group && !removed) return;
    if (!group) setMineHidden(true);
    onChange();
    toast.show('롤링 페이퍼를 삭제했어요.', '되돌리기', () => {
      if (removed) restoreGroup(removed);
      else setMineHidden(false);
      onChange();
      toast.show('롤링 페이퍼를 되돌렸어요.');
    });
  };
}
