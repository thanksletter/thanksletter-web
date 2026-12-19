import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { removeReceivedNotes, restoreTrashNotes } from './note-commands';

vi.mock('@/shared/api/api-client', () => ({
  http: { post: vi.fn(), delete: vi.fn() },
}));

describe('쪽지 명령 API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('받은 쪽지를 삭제하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await removeReceivedNotes([1, 2]);

    expect(http.delete).toHaveBeenCalledWith('/api/notes/received', { json: { noteSeqs: [1, 2] } });
  });

  it('휴지통 쪽지를 복원하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await restoreTrashNotes([3]);

    expect(http.post).toHaveBeenCalledWith('/api/notes/trash/restore', { json: { noteSeqs: [3] } });
  });
});
