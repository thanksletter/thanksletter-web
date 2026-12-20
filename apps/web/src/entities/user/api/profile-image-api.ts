import { queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { type PhotoUpload, putPhoto } from '@/shared/api/put-photo';
import { dataUrlToBlob } from '@/shared/lib/data-url';
import { readUserSeq } from '@/shared/lib/session-user';

import { fetchMe } from './auth-api';

const PROFILE_IMAGE = '/api/users/settings/profile-image';
const FRESH_MS = 5 * 60 * 1000;

export const myProfileQuery = () =>
  queryOptions({
    queryKey: ['users', 'me', 'profile', readUserSeq() ?? null] as const,
    queryFn: fetchMe,
    // 사진 주소는 10분 뒤 만료되므로 그 전에 새 주소를 받는다.
    staleTime: FRESH_MS,
  });

export async function uploadProfileImage(dataUrl: string) {
  const blob = dataUrlToBlob(dataUrl);
  const upload = readData(
    await http
      .post(`${PROFILE_IMAGE}/upload-url`, {
        json: { contentType: blob.type, fileSize: blob.size },
      })
      .json<Payload<PhotoUpload>>(),
  );
  await putPhoto(upload.uploadUrl, blob);
  return upload.fileId;
}

export async function updateProfileImage(fileId: string) {
  await http.put(PROFILE_IMAGE, { json: { fileId } });
}

export async function deleteProfileImage() {
  await http.delete(PROFILE_IMAGE);
}
