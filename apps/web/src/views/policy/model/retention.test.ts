import { describe, expect, it } from 'vitest';

import { privacy } from './privacy';
import { terms } from './terms';

const article = (title: string) =>
  JSON.stringify(
    terms.chapters
      .flatMap((chapter) => chapter.articles ?? [])
      .find((item) => item.title.startsWith(title)),
  );

const retention = JSON.stringify(
  privacy.chapters.find((chapter) => chapter.title.startsWith('3. 보유 기간')),
);

describe('게시물 보관 기간 안내', () => {
  it('이용약관과 개인정보 처리방침의 편지와 링크 보관 기간이 같다', () => {
    expect(article('제12조')).toContain('보낸 편지 기록은 발송 후 3년');
    expect(article('제12조')).toContain('비회원에게 보낸 편지의 링크는 발송 후 30일');
    expect(retention).toContain('["보낸 편지 기록","발송 후 3년","서비스 정책"]');
    expect(retention).toContain('["비회원에게 보낸 편지의 링크","발송 후 30일","서비스 정책"]');
  });

  it('개인정보 처리방침에 탈퇴한 계정의 회원 정보를 탈퇴 후 1년 보관한다고 적는다', () => {
    expect(retention).toContain('탈퇴한 계정의 회원 정보(닉네임, 상태 메시지');
    expect(retention).toContain('생일)","탈퇴 후 1년"');
    expect(retention).not.toContain('지체 없이 파기');
  });

  it.each([
    ['이용약관 제23조', article('제23조')],
    ['개인정보 처리방침', retention],
  ])('%s에 탈퇴 후 남는 편지, 링크, 롤링 페이퍼를 적는다', (_, text) => {
    expect(text).toContain('탈퇴한 사용자');
    expect(text).toContain('비회원에게 보낸 편지의 링크');
    expect(text).toContain('회원이 만든 롤링 페이퍼');
    expect(text).not.toContain('탈퇴한 회원');
  });
});

describe('제공하지 않는 기능 안내', () => {
  it.each([
    ['이용약관', JSON.stringify(terms)],
    ['개인정보 처리방침', JSON.stringify(privacy)],
  ])('%s에 제공하지 않는 로그인과 기능을 적지 않는다', (_, text) => {
    expect(text).toContain('구글');
    expect(text).not.toMatch(/네이버|휴대폰 번호|필터링|계정 정지/);
  });
});
