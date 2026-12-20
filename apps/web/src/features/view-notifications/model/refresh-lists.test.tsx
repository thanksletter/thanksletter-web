import { QueryClient, QueryClientProvider, QueryObserver } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as FriendModule from '@/entities/friend';
import { syncFriends } from '@/entities/friend';
import { noteKeys } from '@/entities/letter';
import type { Notification, NotificationType } from '@/entities/notification';
import { inviteListQuery, paperListQuery } from '@/entities/rolling-paper';
import { readUserId, saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { useNotifications } from './use-notifications';

type Handlers = { onNotification: (notification: Notification) => void };

const mocks = vi.hoisted(() => ({
  handlers: [] as Handlers[],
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
}));
vi.mock('@/entities/friend', async (importOriginal) => ({
  ...(await importOriginal<typeof FriendModule>()),
  syncFriends: vi.fn(),
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  renderHook(() => useNotifications(false), { wrapper });
  const receive = (type: NotificationType) =>
    act(() => mocks.handlers.at(-1)?.onNotification({ notificationSeq: 1, type } as Notification));
  const stale = (queryKey: readonly unknown[]) =>
    client.getQueryState(queryKey)?.isInvalidated ?? false;
  return { client, receive, stale };
}

describe('새 알림을 받은 뒤 목록 갱신', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('지민', 3);
    vi.mocked(syncFriends).mockReset().mockResolvedValue([]);
    vi.spyOn(http, 'get').mockReturnValue({
      json: () => Promise.resolve({ data: { unreadCount: 0 } }),
    } as unknown as ReturnType<typeof http.get>);
  });
  afterEach(() => vi.restoreAllMocks());

  it('친구 요청을 받으면 친구 목록을 동기화한다', async () => {
    const { receive } = setup();

    receive('FRIEND_REQUEST_RECEIVED');

    await waitFor(() => expect(syncFriends).toHaveBeenCalledWith(3));
  });

  it('편지를 받으면 받은 편지와 안 읽은 개수를 갱신한다', async () => {
    const { client, receive, stale } = setup();
    const box = noteKeys.box(readUserId(), 'received');
    const count = noteKeys.unreadCount(readUserId());
    client.setQueryData(box, { pages: [], pageParams: [] });
    client.setQueryData(count, 1);

    receive('NOTE_RECEIVED');

    await waitFor(() => expect(stale(box)).toBe(true));
    expect(stale(count)).toBe(true);
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('롤링 페이퍼에 초대받으면 초대 목록을 갱신한다', async () => {
    const { client, receive, stale } = setup();
    client.setQueryData(inviteListQuery().queryKey, []);
    client.setQueryData(paperListQuery().queryKey, []);

    receive('ROLLING_PAPER_INVITED');

    await waitFor(() => expect(stale(inviteListQuery().queryKey)).toBe(true));
    expect(stale(paperListQuery().queryKey)).toBe(false);
  });

  it('포스트잇을 받으면 롤링 페이퍼 목록을 갱신한다', async () => {
    const { client, receive, stale } = setup();
    client.setQueryData(paperListQuery().queryKey, []);

    receive('POST_IT_RECEIVED');

    await waitFor(() => expect(stale(paperListQuery().queryKey)).toBe(true));
  });

  it('목록을 불러오는 중에 편지를 받으면 그 조회가 끝난 뒤 다시 불러오게 한다', async () => {
    const { client, receive, stale } = setup();
    const box = noteKeys.box(readUserId(), 'received');
    let finish: (pages: unknown) => void = () => undefined;
    const loading = client.prefetchQuery({
      queryKey: box,
      queryFn: () => new Promise((resolve) => (finish = resolve)),
    });

    receive('NOTE_RECEIVED');
    finish([]);
    await loading;

    await waitFor(() => expect(stale(box)).toBe(true));
  });

  it('화면이 처음 목록을 불러오는 중에 초대를 받으면 그 조회가 끝난 뒤 다시 불러온다', async () => {
    const { client, receive } = setup();
    const { queryKey } = inviteListQuery();
    const queryFn = vi
      .fn<() => Promise<unknown[]>>()
      .mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)))
      .mockResolvedValue([]);
    let finish: (invites: unknown[]) => void = () => undefined;
    const observer = new QueryObserver(client, { queryKey, queryFn });
    const stop = observer.subscribe(() => undefined);
    await waitFor(() => expect(queryFn).toHaveBeenCalledTimes(1));

    receive('ROLLING_PAPER_INVITED');
    finish([]);

    await waitFor(() => expect(queryFn).toHaveBeenCalledTimes(2));
    stop();
  });

  it('롤링 페이퍼 화면이 목록을 표시하고 있으면 목록을 다시 조회한다', async () => {
    const { client, receive } = setup();
    client.setQueryData(paperListQuery().queryKey, []);
    new QueryObserver(client, { ...paperListQuery(), enabled: false }).subscribe(() => undefined);

    receive('POST_IT_RECEIVED');

    await waitFor(() =>
      expect(http.get).toHaveBeenCalledWith('/api/rolling-papers', expect.anything()),
    );
  });
});
