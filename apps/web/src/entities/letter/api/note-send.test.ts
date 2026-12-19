import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  dataUrlToBlob,
  recipientSeqOf,
  sendNote,
  UPLOAD_ERROR,
  uploadNotePhotos,
} from './note-send';

vi.mock('@/shared/api/api-client', () => ({ http: { post: vi.fn() } }));

const PHOTO = `data:image/jpeg;base64,${btoa('photo')}`;

function respond(data: unknown) {
  vi.mocked(http.post).mockReturnValueOnce({
    json: () => Promise.resolve({ code: 200, message: '', data }),
  } as unknown as ReturnType<typeof http.post>);
}

describe('recipientSeqOf', () => {
  it('숫자로 된 사용자 번호만 받는 사람 번호로 바꾼다', () => {
    expect(recipientSeqOf('15')).toBe(15);
    expect(recipientSeqOf('doyun.kim')).toBeNull();
    expect(recipientSeqOf('0')).toBeNull();
    expect(recipientSeqOf(undefined)).toBeNull();
  });
});

describe('dataUrlToBlob', () => {
  it('사진 주소의 형식과 크기를 그대로 담는다', () => {
    const blob = dataUrlToBlob(PHOTO);

    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBe('photo'.length);
  });
});

describe('uploadNotePhotos', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it('사진이 없으면 서버에 요청하지 않는다', async () => {
    await expect(uploadNotePhotos([])).resolves.toEqual([]);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('업로드 주소를 발급받아 사진을 올리고 파일 번호를 돌려준다', async () => {
    const put = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', put);
    respond([{ fileId: 'file-1', objectKey: 'key', uploadUrl: 'https://upload/1', expiresAt: '' }]);

    const fileIds = await uploadNotePhotos([PHOTO]);

    expect(http.post).toHaveBeenCalledWith('/api/notes/photos/upload-urls', {
      json: { photos: [{ contentType: 'image/jpeg', fileSize: 5 }] },
    });
    expect(put).toHaveBeenCalledWith(
      'https://upload/1',
      expect.objectContaining({ method: 'PUT', headers: { 'Content-Type': 'image/jpeg' } }),
    );
    expect(fileIds).toEqual(['file-1']);
  });

  it('사진 올리기가 실패하면 오류를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    respond([{ fileId: 'file-1', objectKey: 'key', uploadUrl: 'https://upload/1', expiresAt: '' }]);

    await expect(uploadNotePhotos([PHOTO])).rejects.toThrow(UPLOAD_ERROR);
  });
});

describe('sendNote', () => {
  it('쪽지를 보내고 쪽지 번호를 돌려준다', async () => {
    respond({ noteSeq: 31 });
    const input = { recipientUserSeq: 4, content: 'content', signature: 'sign', fileIds: [] };

    await expect(sendNote(input)).resolves.toBe(31);
    expect(http.post).toHaveBeenCalledWith('/api/notes', { json: input });
  });
});
