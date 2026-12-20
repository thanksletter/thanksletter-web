import type { InfiniteData } from '@tanstack/react-query';

import type { Notification } from '@/entities/notification';

export type NotificationPages = InfiniteData<Notification[], number | undefined>;

export function prependNotification(
  data: NotificationPages | undefined,
  notification: Notification,
): NotificationPages | undefined {
  if (!data) return data;
  const exists = data.pages.some((page) =>
    page.some((item) => item.notificationSeq === notification.notificationSeq),
  );
  if (exists) return data;
  const [first = [], ...rest] = data.pages;
  return { ...data, pages: [[notification, ...first], ...rest] };
}

export function markNotificationsRead(
  data: NotificationPages | undefined,
  notificationSeq?: number,
): NotificationPages | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) =>
      page.map((item) =>
        notificationSeq === undefined || item.notificationSeq === notificationSeq
          ? { ...item, read: true }
          : item,
      ),
    ),
  };
}
