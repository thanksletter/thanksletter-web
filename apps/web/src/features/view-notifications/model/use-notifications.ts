'use client';

import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@thanksletter/ui/toast';
import { useCallback, useEffect } from 'react';

import {
  type Notification,
  NotificationChannel,
  notificationChannelUrl,
  notificationKeys,
  notificationPages,
  readAllNotifications,
  readNotification,
  unreadCountQuery,
} from '@/entities/notification';
import { readUserSeq } from '@/entities/user';

import { friendAddedMessage } from './friend-added';
import {
  markNotificationsRead,
  type NotificationPages,
  prependNotification,
} from './notification-cache';

export function useNotifications(open: boolean) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const userId = String(readUserSeq() ?? '');
  const listKey = notificationKeys.list(userId);
  const countKey = notificationKeys.unreadCount(userId);
  const unread = useQuery(unreadCountQuery(userId));
  const list = useInfiniteQuery({ ...notificationPages(userId), enabled: open });

  useEffect(() => {
    const channel = new NotificationChannel(notificationChannelUrl(window.location.origin), {
      onNotification: (notification) => {
        queryClient.setQueryData<NotificationPages>(notificationKeys.list(userId), (data) =>
          prependNotification(data, notification),
        );
        void queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount(userId) });
        void friendAddedMessage(notification, readUserSeq())
          .then((message) => message && toast.show(message))
          .catch(() => undefined);
      },
      onReconnect: () => {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.user(userId) });
      },
      onConnectFailed: () => {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount(userId) });
      },
    });
    channel.open();
    return () => channel.close();
  }, [queryClient, toast, userId]);

  useEffect(() => {
    if (open) void queryClient.invalidateQueries({ queryKey: notificationKeys.user(userId) });
  }, [open, queryClient, userId]);

  const markRead = useCallback(
    (notification: Notification) => {
      if (notification.read) return;
      queryClient.setQueryData<NotificationPages>(listKey, (data) =>
        markNotificationsRead(data, notification.notificationSeq),
      );
      queryClient.setQueryData<number>(countKey, (count) => Math.max(0, (count ?? 1) - 1));
      void readNotification(notification.notificationSeq).catch(() =>
        queryClient.invalidateQueries({ queryKey: notificationKeys.user(userId) }),
      );
    },
    [countKey, listKey, queryClient, userId],
  );

  const markAllRead = useCallback(() => {
    queryClient.setQueryData<NotificationPages>(listKey, (data) => markNotificationsRead(data));
    queryClient.setQueryData<number>(countKey, 0);
    void readAllNotifications().catch(() =>
      queryClient.invalidateQueries({ queryKey: notificationKeys.user(userId) }),
    );
  }, [countKey, listKey, queryClient, userId]);

  return {
    unreadCount: unread.data ?? 0,
    notifications: list.data?.pages.flat() ?? [],
    loading: list.isPending && open,
    failed: list.isError,
    hasMore: list.hasNextPage,
    loadingMore: list.isFetchingNextPage,
    loadMore: () => void list.fetchNextPage(),
    markRead,
    markAllRead,
  };
}
