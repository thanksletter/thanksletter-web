import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { fetchMyStats, myStatsQuery } from './stats-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn() },
}));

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

    expect(query.queryKey).toEqual(['users', 'me', 'stats']);
    expect(query.queryFn).toBe(fetchMyStats);
  });
});
