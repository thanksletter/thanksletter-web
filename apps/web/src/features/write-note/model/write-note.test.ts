import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createPostIt, movePostIt, type StoredPaper, updatePostIt } from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';

import { saveNote } from './write-note';

vi.mock('@/entities/rolling-paper', () => ({
  createPostIt: vi.fn(),
  movePostIt: vi.fn(),
  updatePostIt: vi.fn(),
}));

const paper = { paperId: 'paper00001', linkToken: null } as StoredPaper;
const fields = {
  x: 1,
  y: 2,
  width: 220,
  height: 140,
  text: '고마워',
  color: 'blue',
  style: 'note',
  size: 'm',
};

const EDITING = { id: 'a', author: '가람', authorUserSeq: 7, mine: true, tilt: 3, ...fields };

describe('saveNote', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    saveUser('가람', 7);
  });

  it('새 포스트잇을 본인 글로 표시한다', async () => {
    vi.mocked(createPostIt).mockResolvedValueOnce('note000001');

    const { note } = await saveNote({ paper, editing: null, fields });

    expect(note).toMatchObject({ id: 'note000001', author: '가람', authorUserSeq: 7, mine: true });
  });

  it('수정한 포스트잇의 작성자를 유지한다', async () => {
    const editing = { id: 'a', author: '가람', authorUserSeq: 7, mine: true, tilt: 0, ...fields };

    const { note } = await saveNote({ paper, editing, fields: { ...fields, text: '수정' } });

    expect(updatePostIt).toHaveBeenCalledWith('a', note);
    expect(note).toEqual({ ...editing, text: '수정' });
    expect(movePostIt).not.toHaveBeenCalled();
  });

  it('수정하면서 옮긴 위치를 서버에 저장한다', async () => {
    const moved = { ...fields, x: 300, y: 400 };

    const { note } = await saveNote({ paper, editing: EDITING, fields: moved });

    expect(movePostIt).toHaveBeenCalledWith('a', note);
    expect(note).toEqual({ ...EDITING, ...moved });
  });

  it('위치만 저장하지 못하면 수정한 내용과 이전 위치를 돌려준다', async () => {
    vi.mocked(movePostIt).mockRejectedValueOnce(new Error('실패'));
    const moved = { ...fields, x: 300, y: 400, text: '수정' };

    const { note, message } = await saveNote({ paper, editing: EDITING, fields: moved });

    expect(note).toEqual({ ...EDITING, text: '수정' });
    expect(message).toBe('내용은 수정했지만 위치를 저장하지 못했어요. 다시 옮겨 주세요.');
  });

  it('내용을 저장하지 못하면 위치도 변경하지 않는다', async () => {
    vi.mocked(updatePostIt).mockRejectedValueOnce(new Error('실패'));

    await expect(
      saveNote({ paper, editing: EDITING, fields: { ...fields, x: 300 } }),
    ).rejects.toThrow('실패');

    expect(movePostIt).not.toHaveBeenCalled();
  });
});
