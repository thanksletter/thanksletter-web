import { describe, expect, it } from 'vitest';

import type { Notification } from '@/entities/notification';

import {
  markNotificationsRead,
  type NotificationPages,
  prependNotification,
} from './notification-cache';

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

describe('prependNotification', () => {
  it('새 알림을 첫 페이지 맨 앞에 넣는다', () => {
    const result = prependNotification(
      pages([notification(2)], [notification(1)]),
      notification(3),
    );

    expect(result?.pages.map((page) => page.map((item) => item.notificationSeq))).toEqual([
      [3, 2],
      [1],
    ]);
  });

  it('이미 있는 알림은 다시 넣지 않는다', () => {
    const data = pages([notification(2)]);

    expect(prependNotification(data, notification(2))).toBe(data);
  });

  it('목록을 아직 불러오지 않았으면 그대로 둔다', () => {
    expect(prependNotification(undefined, notification(3))).toBeUndefined();
  });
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
