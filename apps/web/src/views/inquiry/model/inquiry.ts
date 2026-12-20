export const INQUIRY_TYPES = [
  { value: 'USAGE', label: '이용 방법' },
  { value: 'ACCOUNT', label: '계정·로그인' },
  { value: 'BUG', label: '오류 신고' },
  { value: 'SUGGESTION', label: '제안하기' },
  { value: 'ETC', label: '기타' },
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number]['value'];

export const INQUIRY_TITLE_MAX = 50;
export const INQUIRY_CONTENT_MIN = 10;
export const INQUIRY_CONTENT_MAX = 1000;
export const INQUIRY_PHOTO_MAX = 5;
export const INQUIRY_PHOTO_BYTES = 10 * 1024 * 1024;

export type InquiryDraft = { type: InquiryType | null; title: string; content: string };

export function isInquiryReady({ type, title, content }: InquiryDraft) {
  return type !== null && title.trim().length > 0 && content.trim().length >= INQUIRY_CONTENT_MIN;
}

export function acceptInquiryPhotos(current: number, files: File[]) {
  const room = Math.max(0, INQUIRY_PHOTO_MAX - current);
  const images = files.filter((file) => file.type.startsWith('image/'));
  const sized = images.filter((file) => file.size <= INQUIRY_PHOTO_BYTES);
  const accepted = sized.slice(0, room);
  let error = '';
  if (sized.length < images.length) error = '10MB 이하 사진만 첨부할 수 있어요.';
  if (sized.length > room) error = `사진은 최대 ${INQUIRY_PHOTO_MAX}장까지 첨부할 수 있어요.`;
  return { accepted, error };
}
