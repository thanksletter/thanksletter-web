import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createPostIt, type StoredPaper, updatePostIt } from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';

import { saveNote } from './write-note';

vi.mock('@/entities/rolling-paper', () => ({ createPostIt: vi.fn(), updatePostIt: vi.fn() }));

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

describe('saveNote', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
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
  });
});
