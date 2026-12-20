import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { clearNoteDraft, draftQuery, noteDraft, saveNoteDraft } from './note-draft';
import { DELETED_USER } from './note-paging';
import { uploadNotePhotos } from './note-send';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), put: vi.fn() } }));
vi.mock('./note-send', () => ({
  recipientSeqOf: (uid?: string) => (uid ? Number(uid) : null),
  uploadNotePhotos: vi.fn(),
}));

const response = {
  draftId: 'draft-1',
  recipientUserSeq: 4,
  recipientNickname: 'recipient',
  content: 'content',
  signature: 'sign',
  photos: [{ fileId: 'file-1', url: 'https://photo/1' }],
  savedAt: '2026-12-01T00:00:00Z',
};

describe('noteDraft', () => {
  it('서버 임시 저장을 작성 화면에서 쓰는 모양으로 바꾼다', () => {
    expect(noteDraft(response)).toMatchObject({
      draftId: 'draft-1',
      recipient: { name: 'recipient', uid: '4' },
      body: 'content',
      sign: 'sign',
      photos: ['https://photo/1'],
      photoFileIds: { 'https://photo/1': 'file-1' },
    });
  });

  it('보관 기간 90일 뒤 날짜를 삭제 예정일로 계산한다', () => {
    const expected = new Date('2027-03-01T00:00:00Z').toLocaleDateString('ko-KR');

    expect(noteDraft(response)?.removeOn).toBe(expected);
  });

  it('받는 사람이 없으면 받는 사람을 비워 둔다', () => {
    expect(noteDraft({ ...response, recipientUserSeq: null })?.recipient).toBeNull();
  });

  it('받는 사람이 탈퇴했으면 탈퇴한 사용자로 표시한다', () => {
    expect(noteDraft({ ...response, recipientNickname: null })?.recipient?.name).toBe(DELETED_USER);
  });

  it('내용이 모두 비어 있으면 임시 저장이 없는 것으로 본다', () => {
    const empty = { ...response, recipientUserSeq: null, content: '', signature: null, photos: [] };

    expect(noteDraft(empty)).toBeNull();
  });
});

describe('임시 저장 요청', () => {
  beforeEach(() => vi.clearAllMocks());

  it('임시 저장이 없으면 빈 값으로 조회된다', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 200, message: '', data: null }),
    } as unknown as ReturnType<typeof http.get>);

    await expect(new QueryClient().fetchQuery(draftQuery('user'))).resolves.toBeNull();
    expect(vi.mocked(http.get).mock.calls.at(-1)?.[0]).toBe('/api/notes/draft');
  });

  it('사진을 올린 뒤 파일 번호와 함께 임시 저장한다', async () => {
    vi.mocked(uploadNotePhotos).mockResolvedValueOnce(['file-9']);

    await saveNoteDraft({
      draftId: 'draft-1',
      recipient: { name: 'recipient', uid: '4' },
      body: 'content',
      sign: 'sign',
      photos: ['photo'],
    });

    expect(uploadNotePhotos).toHaveBeenCalledWith(['photo'], undefined);
    expect(http.put).toHaveBeenCalledWith('/api/notes/draft', {
      json: {
        draftId: 'draft-1',
        recipientUserSeq: 4,
        content: 'content',
        signature: 'sign',
        fileIds: ['file-9'],
      },
    });
  });

  it('받는 사람과 서명이 없으면 비워서 임시 저장한다', async () => {
    vi.mocked(uploadNotePhotos).mockResolvedValueOnce([]);

    await saveNoteDraft({ draftId: 'draft-1', recipient: null, body: '', photos: [] });

    expect(http.put).toHaveBeenCalledWith('/api/notes/draft', {
      json: {
        draftId: 'draft-1',
        recipientUserSeq: null,
        content: '',
        signature: null,
        fileIds: [],
      },
    });
  });

  it('임시 저장을 지우면 빈 내용으로 덮어쓴다', async () => {
    await clearNoteDraft('draft-1');

    expect(http.put).toHaveBeenCalledWith('/api/notes/draft', {
      json: {
        draftId: 'draft-1',
        recipientUserSeq: null,
        content: '',
        signature: null,
        fileIds: [],
      },
    });
  });
});
