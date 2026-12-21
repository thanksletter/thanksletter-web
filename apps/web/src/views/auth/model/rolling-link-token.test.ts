import { describe, expect, it } from 'vitest';

import { routes } from '@/shared/config/routes';

import { rollingLinkToken } from './rolling-link-token';

const TOKEN = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

describe('rollingLinkToken', () => {
  it('돌아갈 롤링 페이퍼 주소에서 공유 토큰을 꺼낸다', () => {
    expect(rollingLinkToken(`${routes.rolling}?link=${TOKEN}`)).toBe(TOKEN);
  });

  it('공유 링크 뒤에 붙은 문자는 빼고 꺼낸다', () => {
    expect(rollingLinkToken(`${routes.rolling}?link=${TOKEN}?v=abc`)).toBe(TOKEN);
  });

  it('롤링 페이퍼 주소가 아니거나 링크가 없으면 null을 돌려준다', () => {
    expect(rollingLinkToken(null)).toBeNull();
    expect(rollingLinkToken(`${routes.home}?link=${TOKEN}`)).toBeNull();
    expect(rollingLinkToken(routes.rolling)).toBeNull();
    expect(rollingLinkToken(`https://example.com${routes.rolling}?link=${TOKEN}`)).toBeNull();
  });
});
