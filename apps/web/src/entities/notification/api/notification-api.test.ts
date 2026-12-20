import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  NOTIFICATION_LIMIT,
  notificationPages,
  readAllNotifications,
  readNotification,
  unreadCountQuery,
} from './notification-api';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), post: vi.fn() } }));

const respond = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as unknown as ReturnType<
    typeof http.get
  >;

const notification = (notificationSeq: number) => ({
  notificationSeq,
  type: 'FRIEND_ADDED',
  message: '민서 님과 친구가 됐어요.',
  targetId: null,
  read: false,
  createdAt: '2026-12-20T12:00:00Z',
});

describe('notificationPages', () => {
  beforeEach(() => vi.mocked(http.get).mockReset());

  it('첫 페이지는 개수만 보내고 다음 페이지는 마지막 알림 번호를 index로 보낸다', async () => {
    const firstPage = Array.from({ length: NOTIFICATION_LIMIT }, (_, index) =>
      notification(40 - index),
    );
    vi.mocked(http.get)
      .mockReturnValueOnce(respond(firstPage))
      .mockReturnValueOnce(respond([notification(20)]));
    const client = new QueryClient();

    const result = await client.fetchInfiniteQuery({ ...notificationPages('user-1'), pages: 2 });

    expect(vi.mocked(http.get).mock.calls.map(([, options]) => options?.searchParams)).toEqual([
      { limit: NOTIFICATION_LIMIT },
      { limit: NOTIFICATION_LIMIT, index: 21 },
    ]);
    expect(result.pages.flat()).toHaveLength(NOTIFICATION_LIMIT + 1);
  });

  it('새 알림이 첫 페이지에 추가되어도 다음 페이지를 이어서 조회한다', () => {
    const page = Array.from({ length: NOTIFICATION_LIMIT + 1 }, (_, index) =>
      notification(41 - index),
    );

    expect(notificationPages('user-1').getNextPageParam?.(page as never, [], undefined, [])).toBe(
      21,
    );
  });

  it('한 페이지보다 적게 오면 다음 페이지가 없다', () => {
    const options = notificationPages('user-1');

    expect(
      options.getNextPageParam?.([notification(3)] as never, [], undefined, []),
    ).toBeUndefined();
  });
});

describe('unreadCountQuery', () => {
  it('안 읽은 알림 개수를 돌려준다', async () => {
    vi.mocked(http.get).mockReturnValue(respond({ unreadCount: 4 }));

    await expect(new QueryClient().fetchQuery(unreadCountQuery('user-1'))).resolves.toBe(4);
    expect(http.get).toHaveBeenLastCalledWith('/api/notifications/unread/count', expect.anything());
  });
});

describe('읽음 처리', () => {
  it('알림 하나와 모든 알림을 읽음 처리한다', async () => {
    await readNotification(21);
    await readAllNotifications();

    expect(http.post).toHaveBeenNthCalledWith(1, '/api/notifications/21/read');
    expect(http.post).toHaveBeenNthCalledWith(2, '/api/notifications/read');
  });
});
