import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  clearNoteDraft,
  draftDetailQuery,
  draftEntry,
  draftListQuery,
  noteDraft,
  saveNoteDraft,
} from './note-draft';
import { DELETED_USER } from './note-paging';
import { forgetUploadedPhotos, uploadNotePhotos } from './note-send';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock('./note-send', () => ({
  recipientSeqOf: (uid?: string) => (uid ? Number(uid) : null),
  forgetUploadedPhotos: vi.fn(),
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
});

const summary = {
  draftId: 'draft-1',
  recipientUserSeq: 4,
  recipientNickname: 'recipient',
  preview: 'preview',
  savedAt: '2026-12-01T00:00:00Z',
};

describe('draftEntry', () => {
  it('받는 사람 이름과 미리 보기를 목록에서 쓰는 모양으로 바꾼다', () => {
    expect(draftEntry(summary)).toMatchObject({
      draftId: 'draft-1',
      recipientName: 'recipient',
      preview: 'preview',
    });
  });

  it('보관 기간 90일 뒤 날짜를 삭제 예정일로 계산한다', () => {
    const expected = new Date('2027-03-01T00:00:00Z').toLocaleDateString('ko-KR');

    expect(draftEntry(summary).removeOn).toBe(expected);
  });

  it('받는 사람이 없으면 받는 사람 이름을 비워 둔다', () => {
    expect(draftEntry({ ...summary, recipientUserSeq: null }).recipientName).toBeNull();
  });

  it('받는 사람이 탈퇴했으면 탈퇴한 사용자로 표시한다', () => {
    expect(draftEntry({ ...summary, recipientNickname: null }).recipientName).toBe(DELETED_USER);
  });
});

describe('임시 저장 요청', () => {
  beforeEach(() => vi.clearAllMocks());

  it('임시 저장 목록을 조회한다', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 200, message: '', data: [summary] }),
    } as unknown as ReturnType<typeof http.get>);

    const drafts = await new QueryClient().fetchQuery(draftListQuery('user'));

    expect(drafts.map((draft) => draft.draftId)).toEqual(['draft-1']);
    expect(vi.mocked(http.get).mock.calls.at(-1)?.[0]).toBe('/api/notes/drafts');
  });

  it('임시 저장 하나를 번호로 조회한다', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 200, message: '', data: response }),
    } as unknown as ReturnType<typeof http.get>);

    const draft = await new QueryClient().fetchQuery(draftDetailQuery('user', 'draft-1'));

    expect(draft.body).toBe('content');
    expect(vi.mocked(http.get).mock.calls.at(-1)?.[0]).toBe('/api/notes/drafts/draft-1');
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

  it('임시 저장에 사용한 사진은 새 편지에서 다시 올리도록 기록을 삭제한다', async () => {
    vi.mocked(uploadNotePhotos).mockResolvedValueOnce(['file-9']);

    await saveNoteDraft({ draftId: 'draft-1', recipient: null, body: '', photos: ['photo'] });

    expect(forgetUploadedPhotos).toHaveBeenCalledWith(['file-9']);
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

  it('임시 저장을 삭제하면 번호로 삭제를 요청한다', async () => {
    await clearNoteDraft('draft-1');

    expect(http.delete).toHaveBeenCalledWith('/api/notes/drafts/draft-1');
  });
});
