import { describe, expect, it } from 'vitest';

import { parseServerEnv } from './env';

describe('parseServerEnv', () => {
  it('값이 없으면 로컬 API 주소를 쓴다', () => {
    expect(parseServerEnv({}).THANKSLETTER_API_URL).toBe('http://127.0.0.1:8090');
  });

  it('버전 값이 없으면 local을 쓴다', () => {
    expect(parseServerEnv({}).APP_VERSION).toBe('local');
  });

  it('URL 형식이 아니면 실패한다', () => {
    expect(() => parseServerEnv({ THANKSLETTER_API_URL: 'localhost' })).toThrow();
  });
});
