import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NotificationMenu } from './notification-menu';

const notification = {
  notificationSeq: 4,
  type: 'NOTE_RECEIVED' as const,
  message: '가람 님이 쪽지를 보냈어요.',
  read: false,
  createdAt: '2026-12-21T00:00:00Z',
};

const markRead = vi.fn();

vi.mock('@/features/view-notifications', () => ({
  useNotifications: () => ({
    unreadCount: 1,
    notifications: [notification],
    loading: false,
    failed: false,
    hasMore: false,
    loadingMore: false,
    loadMore: vi.fn(),
    markRead,
    markAllRead: vi.fn(),
  }),
}));

describe('NotificationMenu', () => {
  afterEach(() => {
    cleanup();
    markRead.mockClear();
  });

  it('알림을 누르면 다른 화면으로 이동하지 않고 그 알림을 읽음 처리한다.', () => {
    render(<NotificationMenu />);
    fireEvent.click(screen.getAllByRole('button')[0]);

    fireEvent.click(screen.getByRole('button', { name: /가람 님이 쪽지를 보냈어요/ }));

    expect(markRead).toHaveBeenCalledWith(notification);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
