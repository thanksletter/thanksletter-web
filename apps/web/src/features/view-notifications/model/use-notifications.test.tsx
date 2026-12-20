import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Notification } from '@/entities/notification';

import { useNotifications } from './use-notifications';

type Handlers = {
  onNotification: (notification: Notification) => void;
  onReconnect: () => void;
  onConnectFailed: () => void;
  onReady: () => void;
};

type Pending<T> = { resolve: (value: T) => void };

const mocks = vi.hoisted(() => ({
  handlers: [] as Handlers[],
  resume: vi.fn(),
  friendAddedMessage: vi.fn(),
  counts: [] as Pending<number>[],
  lists: [] as Pending<unknown[]>[],
  readAll: vi.fn(),
  readOne: vi.fn(),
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
    resume() {
      mocks.resume();
    }
  },
  readAllNotifications: mocks.readAll,
  readNotification: mocks.readOne,
  unreadCountQuery: (userId: string) => ({
    queryKey: ['notifications', userId, 'unread-count'],
    queryFn: () => new Promise<number>((resolve) => mocks.counts.push({ resolve })),
  }),
  notificationPages: (userId: string) => ({
    queryKey: ['notifications', userId, 'list'],
    initialPageParam: undefined,
    queryFn: () => new Promise<unknown[]>((resolve) => mocks.lists.push({ resolve })),
    getNextPageParam: (page: Notification[]) =>
      page.length >= 20 ? page.at(-1)?.notificationSeq : undefined,
  }),
}));
vi.mock('@/entities/user', () => ({ readUserSeq: () => 3, readUserId: () => 'u3' }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));
vi.mock('./friend-added', () => ({ friendAddedMessage: mocks.friendAddedMessage }));

const notification = (notificationSeq: number, type = 'NOTE_RECEIVED') =>
  ({ notificationSeq, type, read: false }) as unknown as Notification;

const channel = () => mocks.handlers.at(-1) as Handlers;

function renderNotifications(open = false) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(({ isOpen }) => useNotifications(isOpen), {
    wrapper,
    initialProps: { isOpen: open },
  });
}

async function answer<T>(pending: Pending<T>[], value: T) {
  await waitFor(() => expect(pending.length).toBeGreaterThan(0));
  await act(async () => {
    pending.splice(0).forEach((request) => request.resolve(value));
    await Promise.resolve();
  });
}

describe('useNotifications', () => {
  afterEach(cleanup);

  beforeEach(() => {
    mocks.handlers.length = 0;
    mocks.counts.length = 0;
    mocks.lists.length = 0;
    vi.clearAllMocks();
    mocks.readAll.mockResolvedValue(undefined);
    mocks.readOne.mockResolvedValue(undefined);
    mocks.friendAddedMessage.mockResolvedValue(null);
  });

  it('친구 알림을 실시간으로 받으면 친구가 됐다는 알럿을 띄운다', async () => {
    mocks.friendAddedMessage.mockResolvedValue('테스트 친구 님과 친구가 됐어요.');
    renderNotifications();
    const added = notification(1, 'FRIEND_ADDED');

    act(() => channel().onNotification(added));

    await waitFor(() =>
      expect(mocks.toast.show).toHaveBeenCalledWith('테스트 친구 님과 친구가 됐어요.'),
    );
    expect(mocks.friendAddedMessage).toHaveBeenCalledWith(added, 3);
  });

  it('띄울 문구가 없으면 알럿을 띄우지 않는다', async () => {
    renderNotifications();

    act(() => channel().onNotification(notification(1, 'FRIEND_ADDED')));

    await waitFor(() => expect(mocks.friendAddedMessage).toHaveBeenCalled());
    expect(mocks.toast.show).not.toHaveBeenCalled();
  });

  it('실시간 연결에 실패하면 안 읽은 개수를 다시 조회해 로그인을 확인한다', async () => {
    renderNotifications();
    await answer(mocks.counts, 0);

    act(() => channel().onConnectFailed());

    await waitFor(() => expect(mocks.counts).toHaveLength(1));
  });

  it('새 알림을 받으면 안 읽은 개수를 서버에서 다시 조회한다', async () => {
    const { result } = renderNotifications();
    await answer(mocks.counts, 0);

    act(() => channel().onNotification(notification(9)));
    await answer(mocks.counts, 1);

    await waitFor(() => expect(result.current.unreadCount).toBe(1));
  });

  it('목록을 불러오는 중에 알림을 받으면 늦게 온 예전 응답 대신 새로 조회한 목록을 표시한다', async () => {
    const { result } = renderNotifications(true);
    await waitFor(() => expect(mocks.lists.length).toBeGreaterThan(0));
    await new Promise((resolve) => setTimeout(resolve, 20));
    const stale = mocks.lists.splice(0);

    act(() => channel().onNotification(notification(9)));
    await waitFor(() => expect(mocks.lists.length).toBeGreaterThan(0));
    await act(async () => {
      mocks.lists
        .splice(0)
        .forEach((request) => request.resolve([notification(9), notification(1)]));
      await Promise.resolve();
    });
    await act(async () => {
      stale.forEach((request) => request.resolve([notification(1)]));
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(result.current.notifications.map((item) => item.notificationSeq)).toEqual([9, 1]);
  });

  it('모두 읽음 뒤에 늦게 도착한 예전 개수가 배지를 되돌리지 않는다', async () => {
    const { result, rerender } = renderNotifications();
    await answer(mocks.counts, 5);
    rerender({ isOpen: true });
    await waitFor(() => expect(mocks.counts.length).toBeGreaterThan(0));
    await new Promise((resolve) => setTimeout(resolve, 20));
    const stale = mocks.counts.splice(0);

    await act(() => result.current.markAllRead());
    await waitFor(() => expect(mocks.counts.length).toBeGreaterThan(0));
    await act(async () => {
      mocks.counts.splice(0).forEach((request) => request.resolve(0));
      await Promise.resolve();
    });
    await act(async () => {
      stale.forEach((request) => request.resolve(5));
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(mocks.readAll).toHaveBeenCalledOnce();
    expect(result.current.unreadCount).toBe(0);
  });

  it('모두 읽음 요청이 끝나면 서버의 개수로 다시 맞춘다', async () => {
    const { result } = renderNotifications();
    await answer(mocks.counts, 2);

    await act(() => result.current.markAllRead());
    await answer(mocks.counts, 1);

    await waitFor(() => expect(result.current.unreadCount).toBe(1));
  });

  it('하나를 읽으면 서버에 반영하고 개수를 다시 조회한다', async () => {
    const { result } = renderNotifications();
    await answer(mocks.counts, 2);

    await act(() => result.current.markRead(notification(4)));
    await answer(mocks.counts, 1);

    expect(mocks.readOne).toHaveBeenCalledWith(4);
    await waitFor(() => expect(result.current.unreadCount).toBe(1));
  });

  it('서버가 연결 준비 완료를 알리면 안 읽은 개수를 다시 조회한다', async () => {
    const { result } = renderNotifications();
    await answer(mocks.counts, 0);

    act(() => channel().onReady());
    await answer(mocks.counts, 1);

    await waitFor(() => expect(result.current.unreadCount).toBe(1));
  });

  it('탭으로 돌아오면 안 읽은 개수를 다시 조회하고 끊긴 연결을 다시 잇는다', async () => {
    renderNotifications();
    await answer(mocks.counts, 0);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await waitFor(() => expect(mocks.counts).toHaveLength(1));
    expect(mocks.resume).toHaveBeenCalledOnce();
    visibility.mockRestore();
  });

  it('탭이 가려질 때는 다시 조회하지 않는다', async () => {
    renderNotifications();
    await answer(mocks.counts, 0);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(mocks.counts).toHaveLength(0);
    expect(mocks.resume).not.toHaveBeenCalled();
    visibility.mockRestore();
  });
});
