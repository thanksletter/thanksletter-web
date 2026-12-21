'use client';

import { useQueryClient } from '@tanstack/react-query';

import { noteKeys, refreshNoteBoxes } from '@/entities/letter';
import { readUserId } from '@/entities/user';

type Box = Parameters<typeof noteKeys.box>[1];

export function useRefreshBoxes() {
  const client = useQueryClient();
  return (...boxes: Box[]) => refreshNoteBoxes(client, readUserId(), boxes);
}

export function useExpireDetails() {
  const client = useQueryClient();
  return () => {
    const queryKey = [...noteKeys.user(readUserId()), 'detail'];
    client.removeQueries({ queryKey, type: 'inactive' });
    return client.invalidateQueries({ queryKey, refetchType: 'none' });
  };
}
