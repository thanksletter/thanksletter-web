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

const photoOf = (name: string) => `data:image/jpeg;base64,${btoa(name)}`;
const PHOTO = photoOf('photo');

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
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(http.post).mockReset();
  });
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
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'image/jpeg', 'If-None-Match': '*' },
      }),
    );
    expect(fileIds).toEqual(['file-1']);
  });

  it('사진 올리기가 실패하면 오류를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    respond([{ fileId: 'file-3', objectKey: 'key', uploadUrl: 'https://upload/3', expiresAt: '' }]);

    await expect(uploadNotePhotos([photoOf('broken')])).rejects.toThrow(UPLOAD_ERROR);
  });
});

describe('uploadNotePhotos 재사용', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(http.post).mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('이미 올린 사진은 다시 올리지 않고 같은 파일 번호를 쓴다', async () => {
    await expect(
      uploadNotePhotos(['https://photo/7'], { 'https://photo/7': 'file-7' }),
    ).resolves.toEqual(['file-7']);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('올린 적 없는 사진 주소는 오류를 던진다', async () => {
    await expect(uploadNotePhotos(['https://photo/unknown'])).rejects.toThrow(UPLOAD_ERROR);
  });

  it('같은 사진을 두 번 보내면 한 번만 올린다', async () => {
    const put = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', put);
    const other = photoOf('other');
    respond([{ fileId: 'file-2', objectKey: 'key', uploadUrl: 'https://upload/2', expiresAt: '' }]);

    const first = await uploadNotePhotos([other]);
    const second = await uploadNotePhotos([other]);

    expect(first).toEqual(['file-2']);
    expect(second).toEqual(['file-2']);
    expect(http.post).toHaveBeenCalledTimes(1);
  });
});

describe('sendNote', () => {
  it('쪽지를 보내고 쪽지 번호를 돌려준다', async () => {
    respond({ noteSeq: 31 });
    const input = { recipientUserSeq: 4, content: 'content', signature: 'sign', fileIds: [] };

    await expect(sendNote(input)).resolves.toBe(31);
    expect(http.post).toHaveBeenCalledWith('/api/notes', { json: input });
  });

  it('보낸 쪽지에 쓴 사진을 다음 쪽지에 첨부하면 새로 올린다', async () => {
    vi.mocked(http.post).mockReset();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    const sent = photoOf('sent');
    respond([{ fileId: 'file-3', objectKey: 'key', uploadUrl: 'https://upload/3', expiresAt: '' }]);
    respond({ noteSeq: 32 });
    respond([{ fileId: 'file-4', objectKey: 'key', uploadUrl: 'https://upload/4', expiresAt: '' }]);

    const first = await uploadNotePhotos([sent]);
    await sendNote({ recipientUserSeq: 4, content: 'content', signature: 'sign', fileIds: first });
    const second = await uploadNotePhotos([sent]);

    expect(first).toEqual(['file-3']);
    expect(second).toEqual(['file-4']);
    vi.unstubAllGlobals();
  });
});
