import { describe, expect, it } from 'vitest';

import { contentOf, isChanged } from './letter-change';

const userName = '작성자';
const empty = contentOf({ recipient: null }, userName);
const saved = contentOf(
  {
    recipient: { name: '친구', uid: '4' },
    body: '저장한 본문',
    sign: '저장한 서명',
    photos: ['https://photo/1'],
  },
  userName,
);

describe('isChanged', () => {
  it('아무것도 입력하지 않은 새 편지는 변경되지 않은 것으로 본다.', () => {
    expect(isChanged(empty, empty)).toBe(false);
  });

  it('본문이 공백뿐이면 변경되지 않은 것으로 본다.', () => {
    expect(isChanged({ ...empty, body: ' \n ' }, empty)).toBe(false);
  });

  it('본문을 쓰면 변경된 것으로 본다.', () => {
    expect(isChanged({ ...empty, body: '본문' }, empty)).toBe(true);
  });

  it('받는 사람을 고르면 변경된 것으로 본다.', () => {
    expect(isChanged({ ...empty, recipient: '4' }, empty)).toBe(true);
  });

  it('서명을 기본 이름에서 바꾸면 변경된 것으로 본다.', () => {
    expect(isChanged({ ...empty, sign: '다른 서명' }, empty)).toBe(true);
  });

  it('사진을 추가하면 변경된 것으로 본다.', () => {
    expect(isChanged({ ...empty, photos: ['photo'] }, empty)).toBe(true);
  });

  it('불러온 임시 저장을 그대로 두면 변경되지 않은 것으로 본다.', () => {
    expect(isChanged({ ...saved }, saved)).toBe(false);
  });

  it('불러온 임시 저장의 사진을 지우면 변경된 것으로 본다.', () => {
    expect(isChanged({ ...saved, photos: [] }, saved)).toBe(true);
  });

  it('서명이 비어 있는 임시 저장은 기본 이름으로 비교한다.', () => {
    const noSign = contentOf({ recipient: null, sign: undefined }, userName);

    expect(noSign.sign).toBe(userName);
  });
});
