import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Notification } from '@/entities/notification';

import { friendAddedMessage } from './friend-added';

const mocks = vi.hoisted(() => ({ syncFriends: vi.fn() }));

vi.mock('@/entities/friend', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncFriends: mocks.syncFriends,
}));

const notificationOf = (type: Notification['type']) =>
  ({ notificationSeq: 1, type, message: '알림', read: false }) as unknown as Notification;

describe('friendAddedMessage', () => {
  beforeEach(() => {
    mocks.syncFriends.mockReset();
  });

  it('친구 알림을 받으면 친구 목록을 맞추고 친구가 됐다는 문구를 돌려준다', async () => {
    mocks.syncFriends.mockResolvedValue([{ id: '8', name: '테스트 친구' }]);

    await expect(friendAddedMessage(notificationOf('FRIEND_ADDED'), 3)).resolves.toBe(
      '테스트 친구 님과 친구가 됐어요.',
    );
    expect(mocks.syncFriends).toHaveBeenCalledWith(3);
  });

  it('친구 요청 알림을 받으면 친구 요청 목록을 동기화한다', async () => {
    mocks.syncFriends.mockResolvedValue([]);

    await expect(
      friendAddedMessage(notificationOf('FRIEND_REQUEST_RECEIVED'), 3),
    ).resolves.toBeNull();
    expect(mocks.syncFriends).toHaveBeenCalledWith(3);
  });

  it('친구 알림이 아니거나 로그인 정보가 없으면 문구를 돌려주지 않는다', async () => {
    await expect(friendAddedMessage(notificationOf('NOTE_RECEIVED'), 3)).resolves.toBeNull();
    await expect(friendAddedMessage(notificationOf('FRIEND_ADDED'), undefined)).resolves.toBeNull();
    expect(mocks.syncFriends).not.toHaveBeenCalled();
  });

  it('이미 알고 있는 친구면 문구를 돌려주지 않는다', async () => {
    mocks.syncFriends.mockResolvedValue([]);

    await expect(friendAddedMessage(notificationOf('FRIEND_ADDED'), 3)).resolves.toBeNull();
  });
});
