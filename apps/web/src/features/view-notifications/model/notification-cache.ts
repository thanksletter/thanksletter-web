import type { InfiniteData } from '@tanstack/react-query';

import type { Notification } from '@/entities/notification';

export type NotificationPages = InfiniteData<Notification[], number | undefined>;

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
