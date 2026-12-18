import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createGroupPaper, createPersonalPaper } from './create-rolling-paper';

const api = vi.hoisted(() => ({
  createGroupPaper: vi.fn(),
  createPersonalPaper: vi.fn(),
}));

vi.mock('@/entities/rolling-paper', () => api);

const BACKGROUND = { paint: 'sky', pattern: 'dots' } as const;

describe('롤링 페이퍼 생성', () => {
  beforeEach(() => {
    api.createGroupPaper.mockReset().mockResolvedValue('group00001');
    api.createPersonalPaper.mockReset().mockResolvedValue('mine000001');
  });

  it('함께 쓰기 롤링 페이퍼를 만들면 롤링 페이퍼 식별자와 안내 문구를 돌려준다', async () => {
    const created = await createGroupPaper({
      name: '생일',
      background: BACKGROUND,
      password: '',
      desc: '',
    });

    expect(api.createGroupPaper).toHaveBeenCalledWith({
      title: '생일',
      desc: '',
      background: BACKGROUND,
      password: '',
    });
    expect(created).toEqual({
      groupId: 'group00001',
      message: '생일 롤링 페이퍼를 만들었어요. 멤버들이 포스트잇을 붙일 수 있어요.',
    });
  });

  it('나에게 받기 롤링 페이퍼를 만들면 고른 배경으로 생성을 요청한다', async () => {
    const created = await createPersonalPaper(BACKGROUND);

    expect(api.createPersonalPaper).toHaveBeenCalledWith(BACKGROUND);
    expect(created.message).toBe('내 롤링 페이퍼를 만들었어요. 링크를 공유해 마음을 받아 보세요.');
  });
});
