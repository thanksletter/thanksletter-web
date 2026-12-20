import { describe, expect, it } from 'vitest';

import { acceptInquiryPhotos, INQUIRY_PHOTO_BYTES, isInquiryReady } from './inquiry';
import { inquiryTypeLabel } from './inquiry-list';

const image = (size = 10) => new File([new Uint8Array(size)], 'a.png', { type: 'image/png' });

describe('문의 작성', () => {
  it('유형, 제목, 10자 이상 내용이 있어야 보낼 수 있다', () => {
    expect(
      isInquiryReady({ type: 'BUG', title: '제목', content: '열 글자가 넘는 내용입니다' }),
    ).toBe(true);
    expect(
      isInquiryReady({ type: null, title: '제목', content: '열 글자가 넘는 내용입니다' }),
    ).toBe(false);
    expect(isInquiryReady({ type: 'BUG', title: ' ', content: '열 글자가 넘는 내용입니다' })).toBe(
      false,
    );
    expect(isInquiryReady({ type: 'BUG', title: '제목', content: '짧음' })).toBe(false);
  });

  it('사진은 남은 칸만큼만 받고 넘치면 알린다', () => {
    const result = acceptInquiryPhotos(4, [image(), image()]);
    expect(result.accepted).toHaveLength(1);
    expect(result.error).toBe('사진은 최대 5장까지 첨부할 수 있어요.');
  });

  it('10MB를 넘는 사진과 이미지가 아닌 파일은 받지 않는다', () => {
    const text = new File(['a'], 'a.txt', { type: 'text/plain' });
    const result = acceptInquiryPhotos(0, [image(INQUIRY_PHOTO_BYTES + 1), text, image()]);
    expect(result.accepted).toHaveLength(1);
    expect(result.error).toBe('10MB 이하 사진만 첨부할 수 있어요.');
  });

  it('문의 유형 이름을 돌려준다', () => {
    expect(inquiryTypeLabel('ACCOUNT')).toBe('계정·로그인');
  });
});
