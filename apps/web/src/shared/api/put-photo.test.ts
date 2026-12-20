import { afterEach, describe, expect, it, vi } from 'vitest';

import { putPhoto, UPLOAD_ERROR } from './put-photo';

const photo = new Blob(['photo'], { type: 'image/jpeg' });

describe('putPhoto', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('덮어쓰기 금지 헤더와 파일 형식을 담아 사진을 올린다.', async () => {
    const upload = vi.fn(() => Promise.resolve({ ok: true }));
    vi.stubGlobal('fetch', upload);

    await putPhoto('https://storage.test/1', photo);

    expect(upload).toHaveBeenCalledWith('https://storage.test/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'image/jpeg', 'If-None-Match': '*' },
      body: photo,
    });
  });

  it('저장소가 거절하면 업로드 오류를 던진다.', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve({ ok: false }));

    await expect(putPhoto('https://storage.test/1', photo)).rejects.toThrow(UPLOAD_ERROR);
  });

  it('연결하지 못하면 업로드 오류를 던진다.', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));

    await expect(putPhoto('https://storage.test/1', photo)).rejects.toThrow(UPLOAD_ERROR);
  });
});
