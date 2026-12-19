import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { REQUIRED_TERMS_CODES } from '../model/terms';
import { agreeTerms, cancelSignUp } from './auth-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

describe('auth-api', () => {
  beforeEach(() => {
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it('약관 동의는 동의한 약관 코드 목록을 보낸다.', async () => {
    await agreeTerms(REQUIRED_TERMS_CODES);

    expect(http.post).toHaveBeenCalledWith('/api/users/me/terms-agreements', {
      json: { termsCodes: ['SERVICE', 'PRIVACY'] },
    });
  });

  it('가입 취소는 내 가입 정보 삭제를 요청한다.', async () => {
    await cancelSignUp();

    expect(http.delete).toHaveBeenCalledWith('/api/users/me/signup');
  });
});
