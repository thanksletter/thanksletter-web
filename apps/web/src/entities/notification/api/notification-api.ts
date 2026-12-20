import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { Notification } from '../model/notification';
import { notificationKeys } from './notification-keys';

const NOTIFICATIONS = '/api/notifications';

export const NOTIFICATION_LIMIT = 20;

type UnreadCountResponse = { unreadCount: number };

export const notificationPages = (userId: string) =>
  infiniteQueryOptions({
    queryKey: notificationKeys.list(userId),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams =
        pageParam === undefined
          ? { limit: NOTIFICATION_LIMIT }
          : { limit: NOTIFICATION_LIMIT, index: pageParam };
      return readData(
        await http.get(NOTIFICATIONS, { searchParams, signal }).json<Payload<Notification[]>>(),
      );
    },
    getNextPageParam: (page) =>
      page.length === NOTIFICATION_LIMIT ? page.at(-1)?.notificationSeq : undefined,
  });

export const unreadCountQuery = (userId: string) =>
  queryOptions({
    queryKey: notificationKeys.unreadCount(userId),
    queryFn: async ({ signal }) =>
      readData(
        await http
          .get(`${NOTIFICATIONS}/unread/count`, { signal })
          .json<Payload<UnreadCountResponse>>(),
      ).unreadCount,
  });

export async function readNotification(notificationSeq: number) {
  await http.post(`${NOTIFICATIONS}/${notificationSeq}/read`);
}

export async function readAllNotifications() {
  await http.post(`${NOTIFICATIONS}/read`);
}
