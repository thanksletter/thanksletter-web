import { describe, expect, it } from 'vitest';

import type { Notification } from '@/entities/notification';

import { markNotificationsRead, type NotificationPages } from './notification-cache';

const notification = (notificationSeq: number, read = false): Notification => ({
  notificationSeq,
  type: 'NOTE_RECEIVED',
  message: '지민 님이 쪽지를 보냈어요.',
  targetId: String(notificationSeq),
  read,
  createdAt: '2026-12-20T12:00:00Z',
});

const pages = (...items: Notification[][]): NotificationPages => ({
  pages: items,
  pageParams: items.map(() => undefined),
});

describe('markNotificationsRead', () => {
  it('번호를 주면 그 알림만 읽음으로 바꾼다', () => {
    const result = markNotificationsRead(pages([notification(2), notification(1)]), 1);

    expect(result?.pages[0].map((item) => item.read)).toEqual([false, true]);
  });

  it('번호를 주지 않으면 모든 알림을 읽음으로 바꾼다', () => {
    const result = markNotificationsRead(pages([notification(2)], [notification(1)]));

    expect(result?.pages.flat().every((item) => item.read)).toBe(true);
  });
});
