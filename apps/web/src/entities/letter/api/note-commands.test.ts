import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  deleteTrashNotes,
  emptyTrashNotes,
  removeReceivedNotes,
  removeSentNotes,
  reportReceivedNote,
  restoreTrashNotes,
} from './note-commands';

vi.mock('@/shared/api/api-client', () => ({
  http: { post: vi.fn(), delete: vi.fn() },
}));

describe('쪽지 명령 API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('받은 쪽지를 삭제하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await removeReceivedNotes([1, 2]);

    expect(http.delete).toHaveBeenCalledWith('/api/notes/received', { json: { noteSeqs: [1, 2] } });
  });

  it('보낸 쪽지를 삭제하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await removeSentNotes([7]);
    expect(http.delete).toHaveBeenCalledWith('/api/notes/sent', { json: { noteSeqs: [7] } });
  });

  it('휴지통 쪽지를 복원하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await restoreTrashNotes([3]);

    expect(http.post).toHaveBeenCalledWith('/api/notes/trash/restore', { json: { noteSeqs: [3] } });
  });

  it('휴지통 쪽지를 영구 삭제하면 쪽지 번호 목록을 본문에 담아 요청한다', async () => {
    await deleteTrashNotes([4, 5]);

    expect(http.delete).toHaveBeenCalledWith('/api/notes/trash', { json: { noteSeqs: [4, 5] } });
  });

  it('휴지통을 비우면 전체 삭제 경로로 요청한다', async () => {
    await emptyTrashNotes();

    expect(http.delete).toHaveBeenCalledWith('/api/notes/trash/all');
  });

  it('쪽지를 신고하면 신고 사유와 내용을 본문에 담아 요청한다', async () => {
    await reportReceivedNote(6, 'ETC', 'detail');

    expect(http.post).toHaveBeenCalledWith('/api/notes/6/reports', {
      json: { reasonCode: 'ETC', detail: 'detail' },
    });
  });
});
