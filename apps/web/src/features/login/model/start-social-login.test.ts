import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { markLoginPending, requestLoginUrl } from '@/entities/user';

import { startSocialLogin } from './start-social-login';

vi.mock('@/entities/user', () => ({ markLoginPending: vi.fn(), requestLoginUrl: vi.fn() }));

describe('startSocialLogin', () => {
  const assign = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('location', { assign });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('구글 로그인을 시작하면 발급된 로그인 주소로 이동한다.', async () => {
    vi.mocked(requestLoginUrl).mockResolvedValue('https://google.test/authorize');

    await startSocialLogin('google');

    expect(requestLoginUrl).toHaveBeenCalledExactlyOnceWith('google');
    expect(markLoginPending).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledExactlyOnceWith('https://google.test/authorize');
  });

  it('로그인 주소를 발급받지 못하면 이동하지 않는다.', async () => {
    vi.mocked(requestLoginUrl).mockRejectedValue(new Error('unavailable'));

    await expect(startSocialLogin('google')).rejects.toThrow('unavailable');
    expect(markLoginPending).not.toHaveBeenCalled();
    expect(assign).not.toHaveBeenCalled();
  });
});
