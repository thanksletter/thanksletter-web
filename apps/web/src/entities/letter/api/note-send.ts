import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { readUserSeq } from '@/shared/lib/session-user';

const NOTES = '/api/notes';

export const RECIPIENT_ERROR = '받는 사람을 찾지 못했어요. 친구 목록에서 다시 선택해 주세요.';
export const UPLOAD_ERROR = '사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.';

type PhotoUpload = { fileId: string; objectKey: string; uploadUrl: string; expiresAt: string };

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

export function dataUrlToBlob(url: string) {
  const [header = '', data = ''] = url.split(',');
  const type = /^data:([^;,]+)/.exec(header)?.[1] ?? 'application/octet-stream';
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type });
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
    uploads.map(async (upload, index) => {
      const blob = blobs[index];
      const response = await fetch(upload.uploadUrl, {
        method: 'PUT',
        // 서버가 덮어쓰기 금지를 위해 이 헤더를 서명에 포함하므로 반드시 동일하게 보내야 한다.
        headers: { 'Content-Type': blob?.type ?? '', 'If-None-Match': '*' },
        body: blob,
      });
      if (!response.ok) throw new Error(UPLOAD_ERROR);
    }),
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
