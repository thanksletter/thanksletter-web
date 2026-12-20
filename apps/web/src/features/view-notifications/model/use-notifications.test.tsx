import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Notification } from '@/entities/notification';

import { useNotifications } from './use-notifications';

type Handlers = { onNotification: (notification: Notification) => void };

const mocks = vi.hoisted(() => ({
  handlers: [] as Handlers[],
  friendAddedMessage: vi.fn(),
  toast: { show: vi.fn(), hide: vi.fn() },
}));

vi.mock('@/entities/notification', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  NotificationChannel: class {
    constructor(_url: string, handlers: Handlers) {
      mocks.handlers.push(handlers);
    }
    open() {}
    close() {}
  },
  unreadCountQuery: (userId: string) => ({
    queryKey: ['notifications', userId, 'unread'],
    queryFn: () => 0,
  }),
}));
vi.mock('@/entities/user', () => ({ readUserSeq: () => 3 }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));
vi.mock('./friend-added', () => ({ friendAddedMessage: mocks.friendAddedMessage }));

const notification = { notificationSeq: 1, type: 'FRIEND_ADDED' } as unknown as Notification;

function renderNotifications() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => useNotifications(false), { wrapper });
}

describe('useNotifications', () => {
  beforeEach(() => {
    mocks.handlers.length = 0;
    vi.clearAllMocks();
  });

  it('친구 알림을 실시간으로 받으면 친구가 됐다는 알럿을 띄운다', async () => {
    mocks.friendAddedMessage.mockResolvedValue('테스트 친구 님과 친구가 됐어요.');
    renderNotifications();

    act(() => mocks.handlers.at(-1)?.onNotification(notification));

    await waitFor(() =>
      expect(mocks.toast.show).toHaveBeenCalledWith('테스트 친구 님과 친구가 됐어요.'),
    );
    expect(mocks.friendAddedMessage).toHaveBeenCalledWith(notification, 3);
  });

  it('띄울 문구가 없으면 알럿을 띄우지 않는다', async () => {
    mocks.friendAddedMessage.mockResolvedValue(null);
    renderNotifications();

    act(() => mocks.handlers.at(-1)?.onNotification(notification));

    await waitFor(() => expect(mocks.friendAddedMessage).toHaveBeenCalled());
    expect(mocks.toast.show).not.toHaveBeenCalled();
  });
});
