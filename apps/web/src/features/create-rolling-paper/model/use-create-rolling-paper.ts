'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { paperListQuery } from '@/entities/rolling-paper';

import { createGroupPaper, createPersonalPaper } from './create-rolling-paper';

export function useCreateRollingPaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGroupPaper,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paperListQuery().queryKey }),
  });
}

export function useCreatePersonalPaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPersonalPaper,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paperListQuery().queryKey }),
  });
}
