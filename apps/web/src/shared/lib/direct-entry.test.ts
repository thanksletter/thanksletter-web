import { describe, expect, it } from 'vitest';

import { routes } from '@/shared/config/routes';

import { isDirectEntryAllowed } from './direct-entry';

describe('isDirectEntryAllowed', () => {
  it('랜딩은 바로 들어올 수 있다', () => {
    expect(isDirectEntryAllowed('/', '')).toBe(true);
  });

  it('공유 링크는 바로 들어올 수 있다', () => {
    expect(isDirectEntryAllowed('/letter', '?code=abc')).toBe(true);
    expect(isDirectEntryAllowed('/rolling', '?link=abc')).toBe(true);
    expect(isDirectEntryAllowed('/friends/invite', '?code=abc')).toBe(true);
    expect(isDirectEntryAllowed(routes.guestNote, '?token=abc')).toBe(true);
  });

  it('공유 값이 없는 공유 페이지는 막는다', () => {
    expect(isDirectEntryAllowed('/letter', '')).toBe(false);
    expect(isDirectEntryAllowed('/rolling', '?of=me')).toBe(false);
    expect(isDirectEntryAllowed('/friends/invite', '?code=')).toBe(false);
    expect(isDirectEntryAllowed(routes.guestNote, '')).toBe(false);
  });

  it('쪽지 작성에 직접 진입하거나 새로고침할 수 있다', () => {
    expect(isDirectEntryAllowed('/write', '')).toBe(true);
  });

  it.each([routes.login, routes.about, routes.terms, routes.privacy])(
    '로그인 없이 볼 수 있는 %s 페이지는 바로 들어올 수 있다',
    (pathname) => {
      expect(isDirectEntryAllowed(pathname, '')).toBe(true);
    },
  );

  it('없는 주소는 안내 화면을 표시하도록 이동하지 않는다', () => {
    expect(isDirectEntryAllowed('/no-such-page', '')).toBe(true);
  });

  it('그 밖의 페이지는 막는다', () => {
    expect(isDirectEntryAllowed('/letterbox', '?tab=sent')).toBe(false);
    expect(isDirectEntryAllowed('/account', '')).toBe(false);
  });
});
