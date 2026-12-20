import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { fetchMyStats, myStatsQuery } from './stats-api';

const session = vi.hoisted((): { userSeq?: number } => ({ userSeq: 7 }));

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn() },
}));
vi.mock('@/shared/lib/session-user', () => ({ readUserSeq: () => session.userSeq }));

const STATS = {
  receivedNoteCount: 3,
  sentNoteCount: 1,
  friendCount: 5,
  postItCount: 2,
  rollingPaperCount: 1,
};

describe('stats-api', () => {
  beforeEach(() => {
    vi.mocked(http.get).mockReset();
    vi.mocked(http.get).mockReturnValue({
      json: () => Promise.resolve({ code: 'OK', message: 'OK', data: STATS }),
    } as unknown as ReturnType<typeof http.get>);
  });

  it('내 정보 통계를 조회한다.', async () => {
    await expect(fetchMyStats()).resolves.toEqual(STATS);
    expect(http.get).toHaveBeenCalledWith('/api/users/me/stats');
  });

  it('내 정보 통계 조회 쿼리는 통계 조회 함수를 사용한다.', () => {
    const query = myStatsQuery();

    expect(query.queryKey).toEqual(['users', 'me', 'stats', 7]);
    expect(query.queryFn).toBe(fetchMyStats);
  });

  it('로그인한 계정이 바뀌면 다른 계정의 통계 캐시를 사용하지 않는다.', () => {
    session.userSeq = 7;
    const before = myStatsQuery().queryKey;
    session.userSeq = 8;

    expect(myStatsQuery().queryKey).not.toEqual(before);
    session.userSeq = 7;
  });

  it('로그인 정보가 없으면 계정 번호 자리를 비워 둔다.', () => {
    session.userSeq = undefined;

    expect(myStatsQuery().queryKey).toEqual(['users', 'me', 'stats', null]);
    session.userSeq = 7;
  });
});
