import { beforeEach, describe, expect, it } from 'vitest';

import { peekReturnTo, setReturnTo, takeReturnTo } from './demo-return-to';

describe('takeReturnTo', () => {
  beforeEach(() => sessionStorage.clear());

  it('같은 사이트의 주소면 경로를 돌려준다.', () => {
    setReturnTo('/guest-note?token=a&reply=1');

    expect(takeReturnTo()).toBe('/guest-note?token=a&reply=1');
  });

  it('다른 사이트 주소면 null을 돌려준다.', () => {
    setReturnTo('https://evil.test/guest-note');

    expect(takeReturnTo()).toBeNull();
  });

  it('경로가 다른 사이트 주소로 읽히면 null을 돌려준다.', () => {
    setReturnTo('/.//evil.test/guest-note');

    expect(takeReturnTo()).toBeNull();
  });

  it('주소를 꺼낸 뒤에는 저장된 주소를 삭제한다.', () => {
    setReturnTo('/letterbox');

    takeReturnTo();

    expect(peekReturnTo()).toBeNull();
  });
});

describe('peekReturnTo', () => {
  beforeEach(() => sessionStorage.clear());

  it('주소를 읽어도 저장된 주소를 유지한다.', () => {
    setReturnTo('/letterbox');

    peekReturnTo();

    expect(peekReturnTo()).toBe('/letterbox');
  });
});
