import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { REQUIRED_TERMS_CODES } from '../model/terms';
import {
  agreeTerms,
  cancelSignUp,
  requestLoginUrl,
  updateNickname,
  updateNotification,
} from './auth-api';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

describe('auth-api', () => {
  beforeEach(() => {
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it.each([
    { name: '카카오', provider: 'kakao', path: '/api/auth/login' },
    { name: '구글', provider: 'google', path: '/api/auth/login/google' },
  ] as const)(
    '$name 로그인 주소를 요청하면 발급된 주소를 돌려준다.',
    async ({ provider, path }) => {
      const authorizationUrl = `https://${provider}.test/authorize`;
      vi.mocked(http.get).mockReturnValue({
        json: () => Promise.resolve({ data: { authorizationUrl } }),
      } as unknown as ReturnType<typeof http.get>);

      await expect(requestLoginUrl(provider)).resolves.toBe(authorizationUrl);
      expect(http.get).toHaveBeenCalledWith(path);
    },
  );

  it('약관 동의는 동의한 약관 코드 목록을 보낸다.', async () => {
    await agreeTerms(REQUIRED_TERMS_CODES);

    expect(http.post).toHaveBeenCalledWith('/api/users/me/terms-agreements', {
      json: { termsCodes: ['SERVICE', 'PRIVACY'] },
    });
  });

  it('이름 수정은 닉네임 변경을 요청한다.', async () => {
    await updateNickname('가람');

    expect(http.put).toHaveBeenCalledWith('/api/users/settings/nickname', {
      json: { nickname: '가람' },
    });
  });

  it('알림 설정은 알림 종류와 수신 여부를 보낸다.', async () => {
    await updateNotification('NOTE_RECEIVED', false);

    expect(http.put).toHaveBeenCalledWith('/api/users/settings/notification', {
      json: { type: 'NOTE_RECEIVED', enabled: false },
    });
  });

  it('가입 취소는 내 가입 정보 삭제를 요청한다.', async () => {
    await cancelSignUp();

    expect(http.delete).toHaveBeenCalledWith('/api/users/me/signup');
  });
});
