'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { receivedRequestsQuery } from '@/entities/friend';
import { receivedLetter, receivedQuery } from '@/entities/letter';
import { inviteListQuery } from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';

import { buildNotifications } from './notifications';

const EMPTY: never[] = [];

export function useNotifications() {
  const letters = useInfiniteQuery(receivedQuery(readUserId()));
  const requests = useQuery(receivedRequestsQuery());
  const invites = useQuery(inviteListQuery());
  const items = buildNotifications(
    letters.data?.pages[0]?.map(receivedLetter) ?? EMPTY,
    requests.data ?? EMPTY,
    invites.data ?? EMPTY,
  );
  return {
    items,
    loading: letters.isPending || requests.isPending || invites.isPending,
    refetch: () => {
      void letters.refetch();
      void requests.refetch();
      void invites.refetch();
    },
  };
}
