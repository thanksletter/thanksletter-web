import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';
import { UPLOAD_ERROR } from '@/shared/api/put-photo';

import { deleteProfileImage, updateProfileImage, uploadProfileImage } from './profile-image-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const PATH = '/api/users/settings/profile-image';
const PHOTO = `data:image/jpeg;base64,${btoa('photo')}`;

describe('profile-image-api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(http.post).mockReturnValue({
      json: () =>
        Promise.resolve({
          code: 201,
          message: '',
          data: {
            fileId: 'file-1',
            objectKey: 'key',
            uploadUrl: 'https://upload/1',
            expiresAt: '',
          },
        }),
    } as unknown as ReturnType<typeof http.post>);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('업로드 주소를 발급받아 사진을 직접 올리고 파일 번호를 돌려준다', async () => {
    const put = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', put);

    await expect(uploadProfileImage(PHOTO)).resolves.toBe('file-1');

    expect(http.post).toHaveBeenCalledWith(`${PATH}/upload-url`, {
      json: { contentType: 'image/jpeg', fileSize: 5 },
    });
    expect(put).toHaveBeenCalledWith(
      'https://upload/1',
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'image/jpeg', 'If-None-Match': '*' },
      }),
    );
  });

  it('사진을 올리지 못하면 오류를 알린다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(uploadProfileImage(PHOTO)).rejects.toThrow(UPLOAD_ERROR);
  });

  it('파일 번호로 변경하고, 삭제를 요청한다', async () => {
    await updateProfileImage('file-1');
    await deleteProfileImage();

    expect(http.put).toHaveBeenCalledWith(PATH, { json: { fileId: 'file-1' } });
    expect(http.delete).toHaveBeenCalledWith(PATH);
  });
});
