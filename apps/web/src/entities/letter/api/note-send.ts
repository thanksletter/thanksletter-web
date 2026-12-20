import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { type PhotoUpload, putPhoto, UPLOAD_ERROR } from '@/shared/api/put-photo';
import { dataUrlToBlob } from '@/shared/lib/data-url';
import { readUserSeq } from '@/shared/lib/session-user';

const NOTES = '/api/notes';

export const RECIPIENT_ERROR = '받는 사람을 찾지 못했어요. 친구 목록에서 다시 선택해 주세요.';

export { UPLOAD_ERROR };

export type SendNoteInput = {
  recipientUserSeq: number;
  content: string;
  signature: string;
  fileIds: string[];
  draftId?: string;
};

export function recipientSeqOf(uid: string | undefined) {
  return uid && /^[1-9]\d*$/.test(uid) ? Number(uid) : null;
}

const uploadedPhotoIds = new Map<number | undefined, Map<string, string>>();

function photoCache() {
  const userSeq = readUserSeq();
  let cache = uploadedPhotoIds.get(userSeq);
  if (!cache) {
    cache = new Map();
    uploadedPhotoIds.set(userSeq, cache);
  }
  return cache;
}

async function issueUploads(blobs: Blob[]) {
  const photos = blobs.map((blob) => ({ contentType: blob.type, fileSize: blob.size }));
  const uploads = readData(
    await http
      .post(`${NOTES}/photos/upload-urls`, { json: { photos } })
      .json<Payload<PhotoUpload[]>>(),
  );
  await Promise.all(
    uploads.map((upload, index) => putPhoto(upload.uploadUrl, blobs[index] ?? new Blob())),
  );
  return uploads.map((upload) => upload.fileId);
}

export async function uploadNotePhotos(urls: string[], restored?: Record<string, string>) {
  const cached = photoCache();
  const idOf = (url: string) => restored?.[url] ?? cached.get(url);
  const fresh = [...new Set(urls)].filter((url) => !idOf(url));
  if (fresh.some((url) => !url.startsWith('data:'))) throw new Error(UPLOAD_ERROR);
  if (fresh.length > 0) {
    const fileIds = await issueUploads(fresh.map(dataUrlToBlob));
    fresh.forEach((url, index) => cached.set(url, fileIds[index] ?? ''));
  }
  return urls.map((url) => idOf(url) ?? '');
}

export function forgetUploadedPhotos(fileIds: string[]) {
  const cached = photoCache();
  cached.forEach((fileId, url) => {
    if (fileIds.includes(fileId)) cached.delete(url);
  });
}

export async function sendNote(input: SendNoteInput) {
  const data = readData(
    await http.post(NOTES, { json: input }).json<Payload<{ noteSeq: number }>>(),
  );
  forgetUploadedPhotos(input.fileIds);
  return data.noteSeq;
}
