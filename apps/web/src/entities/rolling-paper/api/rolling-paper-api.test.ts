import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { createPersonalPaper } from './rolling-paper-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { post: vi.fn() },
}));

describe('createPersonalPaper', () => {
  beforeEach(() => {
    vi.mocked(http.post)
      .mockReset()
      .mockReturnValue({
        json: () =>
          Promise.resolve({ code: 201, message: '', data: { rollingPaperId: 'mine000001' } }),
      } as unknown as ReturnType<typeof http.post>);
  });

  it('고른 배경으로 나에게 받기 롤링 페이퍼 생성을 요청한다', async () => {
    const paperId = await createPersonalPaper({ paint: 'sky', pattern: 'dots' });

    expect(paperId).toBe('mine000001');
    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers', {
      json: {
        paperType: 'PERSONAL',
        title: '내 롤링 페이퍼',
        description: null,
        backgroundColor: 'SKY',
        backgroundPattern: 'DOTS',
        password: null,
      },
    });
  });
});
