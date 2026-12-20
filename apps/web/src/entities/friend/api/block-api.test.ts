import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';
import { USER_KEY } from '@/shared/lib/session-user';

import { blockUser, syncBlocked, unblockUser } from './block-api';
import { readBlocked, saveBlocked } from './demo-blocked';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));
vi.mock('./demo-blocked', () => ({ readBlocked: vi.fn(), saveBlocked: vi.fn() }));

const respond = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as unknown as ReturnType<
    typeof http.get
  >;

describe('block-api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('차단 목록을 서버에서 받아 저장하고 저장된 목록을 돌려준다', async () => {
    vi.mocked(http.get).mockReturnValue(
      respond([{ userBlockSeq: 1, userSeq: 11, nickname: '가람' }]),
    );
    vi.mocked(readBlocked).mockReturnValue([{ id: '11', name: '가람', uid: '11', date: '' }]);

    const blocked = await syncBlocked();

    expect(http.get).toHaveBeenCalledWith('/api/users/blocks', { searchParams: { limit: 50 } });
    expect(saveBlocked).toHaveBeenCalledWith([{ id: '11', name: '가람', uid: '11', date: '' }]);
    expect(blocked).toHaveLength(1);
  });

  it('조회하는 동안 로그아웃하면 차단 목록을 저장하지 않는다', async () => {
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '지민', userSeq: 1 }));
    vi.mocked(http.get).mockReturnValue(respond([]));

    const syncing = syncBlocked();
    localStorage.removeItem(USER_KEY);

    await expect(syncing).resolves.toEqual([]);
    expect(saveBlocked).not.toHaveBeenCalled();
  });

  it('사용자를 차단하고 차단을 해제한다', async () => {
    await blockUser('11');
    await unblockUser('11');

    expect(http.post).toHaveBeenCalledWith('/api/users/blocks', { json: { blockedUserSeq: 11 } });
    expect(http.delete).toHaveBeenCalledWith('/api/users/blocks/11');
  });
});
