'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setPaper } from '@/entities/rolling-paper';

import { changedFields, editRollingPaper } from './edit-rolling-paper';

export function useEditRollingPaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editRollingPaper,
    onSuccess: (_message, change) => setPaper(queryClient, change.paper.key, changedFields(change)),
  });
}
