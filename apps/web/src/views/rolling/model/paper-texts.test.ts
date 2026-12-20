import { describe, expect, it } from 'vitest';

import { gateText } from './paper-texts';

const JOIN = { shareToken: 'token', title: '개발팀', memberCount: 3, passwordRequired: false };

describe('gateText', () => {
  it('공유 링크 참여 화면은 함께 쓰기 제목과 멤버 수를 보여 준다', () => {
    expect(gateText({ kind: 'join', owner: null, join: JOIN })).toEqual({
      lead: '개발팀에',
      tail: '초대받았어요',
      body: '멤버 3명이 함께 쓰고 있어요. 참여하면 함께 포스트잇을 붙일 수 있어요.',
    });
  });

  it('비밀번호가 필요하면 비밀번호를 입력하라고 안내한다', () => {
    expect(
      gateText({ kind: 'join', owner: null, join: { ...JOIN, passwordRequired: true } }).body,
    ).toBe('멤버 3명이 함께 쓰고 있어요. 비밀번호를 입력하면 참여할 수 있어요.');
  });

  it('다른 사람의 롤링 페이퍼 참여 화면은 참여할지 묻는다', () => {
    expect(
      gateText({ kind: 'join', owner: null, join: { ...JOIN, visitPaperId: 'paper00002' } }),
    ).toEqual({
      lead: '개발팀에',
      tail: '참여할까요?',
      body: '참여하면 함께 보고 있는 사람들과 실시간으로 포스트잇을 붙일 수 있어요.',
    });
  });
});
