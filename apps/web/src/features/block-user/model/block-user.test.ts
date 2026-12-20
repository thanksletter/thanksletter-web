import { beforeEach, describe, expect, it, vi } from 'vitest';

import { block, blockUser } from '@/entities/friend';

import { blockNoteAuthor } from './block-user';

vi.mock('@/entities/friend', () => ({ block: vi.fn(), blockUser: vi.fn() }));

describe('blockNoteAuthor', () => {
  beforeEach(() => vi.clearAllMocks());

  it('작성자의 회원 번호로 서버에 차단을 저장한다', async () => {
    const message = await blockNoteAuthor(7, '가람');

    expect(blockUser).toHaveBeenCalledWith('7');
    expect(block).toHaveBeenCalledWith(expect.objectContaining({ id: '7', uid: '7' }));
    expect(message).toContain('가람 님을 차단했어요.');
  });

  it('서버 저장에 실패하면 차단 목록에 추가하지 않는다', async () => {
    vi.mocked(blockUser).mockRejectedValueOnce(new Error('실패'));

    await expect(blockNoteAuthor(7, '가람')).rejects.toThrow('실패');

    expect(block).not.toHaveBeenCalled();
  });
});
