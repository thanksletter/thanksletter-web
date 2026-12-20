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
import { markNotificationsRead, type NotificationPages } from './notification-cache';
import { refreshLists } from './refresh-lists';

export function useNotifications(open: boolean) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const userId = String(readUserSeq() ?? '');
  const listKey = notificationKeys.list(userId);
  const countKey = notificationKeys.unreadCount(userId);
  const unread = useQuery(unreadCountQuery(userId));
  const list = useInfiniteQuery({ ...notificationPages(userId), enabled: open });

  const refresh = useCallback(() => {
    const queryKey = notificationKeys.user(userId);
    void queryClient
      .cancelQueries({ queryKey })
      .then(() => queryClient.invalidateQueries({ queryKey }));
  }, [queryClient, userId]);

  useEffect(() => {
    const channel = new NotificationChannel(notificationChannelUrl(window.location.origin), {
      onNotification: (notification) => {
        refresh();
        refreshLists(queryClient, notification.type);
        void friendAddedMessage(notification, readUserSeq())
          .then((message) => message && toast.show(message))
          .catch(() => undefined);
      },
      onReconnect: refresh,
      onReady: refresh,
      onConnectFailed: () => {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount(userId) });
      },
    });
    channel.open();
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      refresh();
      channel.resume();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      channel.close();
    };
  }, [queryClient, refresh, toast, userId]);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const markRead = useCallback(
    async (notification: Notification) => {
      if (notification.read) return;
      await queryClient.cancelQueries({ queryKey: notificationKeys.user(userId) });
      queryClient.setQueryData<NotificationPages>(listKey, (data) =>
        markNotificationsRead(data, notification.notificationSeq),
      );
      queryClient.setQueryData<number>(countKey, (count) => Math.max(0, (count ?? 1) - 1));
      await readNotification(notification.notificationSeq).catch(() => undefined);
      refresh();
    },
    [countKey, listKey, queryClient, refresh, userId],
  );

  const markAllRead = useCallback(async () => {
    await queryClient.cancelQueries({ queryKey: notificationKeys.user(userId) });
    queryClient.setQueryData<NotificationPages>(listKey, (data) => markNotificationsRead(data));
    queryClient.setQueryData<number>(countKey, 0);
    await readAllNotifications().catch(() => undefined);
    refresh();
  }, [countKey, listKey, queryClient, refresh, userId]);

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
