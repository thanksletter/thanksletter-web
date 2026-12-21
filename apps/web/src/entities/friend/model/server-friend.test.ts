import { describe, expect, it } from 'vitest';

import { toFriend, toneOf, toRequest, toSent } from './server-friend';

const SUMMARY = { friendRequestSeq: 7, userSeq: 13, nickname: '지민' };

describe('server-friend', () => {
  it('사용자 번호로 1부터 6까지의 색을 정한다', () => {
    expect(toneOf(0)).toBe(1);
    expect(toneOf(5)).toBe(6);
    expect(toneOf(6)).toBe(1);
  });

  it('친구 응답을 화면의 친구로 바꾼다', () => {
    expect(toFriend({ friendSeq: 1, userSeq: 13, nickname: '지민' })).toEqual({
      id: '13',
      name: '지민',
      uid: '13',
      tone: 2,
      sub: '',
    });
  });

  it('프로필 사진 주소가 있으면 친구와 받은 요청에 담는다', () => {
    const profileImageUrl = 'https://photo/13';

    expect(toFriend({ friendSeq: 1, userSeq: 13, nickname: '지민', profileImageUrl }).photo).toBe(
      profileImageUrl,
    );
    expect(toRequest({ ...SUMMARY, profileImageUrl }).photo).toBe(profileImageUrl);
    expect(toRequest({ ...SUMMARY, profileImageUrl: null }).photo).toBeUndefined();
  });

  it('친구 응답의 상태 메시지와 내 메모를 담는다', () => {
    const friend = { friendSeq: 1, userSeq: 13, nickname: '지민' };

    expect(toFriend({ ...friend, statusMessage: '새집 정리 중', memo: '대학 동기' })).toMatchObject(
      {
        status: '새집 정리 중',
        memo: '대학 동기',
      },
    );
    expect(toFriend({ ...friend, statusMessage: null, memo: null })).toMatchObject({ memo: null });
  });

  it('받은 요청은 요청 번호를 아이디로 사용한다', () => {
    const request = toRequest(SUMMARY);

    expect(request.id).toBe('7');
    expect(request.uid).toBe('13');
    expect(request.name).toBe('지민');
  });

  it('보낸 요청을 대기 중 상태로 바꾼다', () => {
    expect(toSent(SUMMARY)).toEqual({ uid: '13', name: '지민', tone: 2, date: '대기 중' });
  });
});
