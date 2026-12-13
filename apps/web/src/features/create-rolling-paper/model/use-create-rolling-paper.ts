'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { paperListQuery } from '@/entities/rolling-paper';

import { createGroupPaper } from './create-rolling-paper';

export function useCreateRollingPaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGroupPaper,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paperListQuery().queryKey }),
  });
}
