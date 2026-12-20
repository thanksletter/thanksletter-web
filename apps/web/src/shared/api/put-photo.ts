export const UPLOAD_ERROR = '사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.';

export type PhotoUpload = {
  fileId: string;
  objectKey: string;
  uploadUrl: string;
  expiresAt: string;
};

export async function putPhoto(uploadUrl: string, blob: Blob) {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    // 서버가 덮어쓰기 금지를 위해 이 헤더를 서명에 포함하므로 반드시 동일하게 보내야 한다.
    headers: { 'Content-Type': blob.type, 'If-None-Match': '*' },
    body: blob,
  }).catch(() => null);
  if (!response?.ok) throw new Error(UPLOAD_ERROR);
}
