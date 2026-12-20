'use client';

import { useQueryClient } from '@tanstack/react-query';

import { noteKeys } from '@/entities/letter';
import { readUserId } from '@/entities/user';

type Box = Parameters<typeof noteKeys.box>[1];

export function useRefreshBoxes() {
  const client = useQueryClient();
  return (...boxes: Box[]) =>
    Promise.all(
      boxes.map((box) => client.invalidateQueries({ queryKey: noteKeys.box(readUserId(), box) })),
    );
}

export function useExpireDetails() {
  const client = useQueryClient();
  return () => {
    const queryKey = [...noteKeys.user(readUserId()), 'detail'];
    client.removeQueries({ queryKey, type: 'inactive' });
    return client.invalidateQueries({ queryKey, refetchType: 'none' });
  };
}
