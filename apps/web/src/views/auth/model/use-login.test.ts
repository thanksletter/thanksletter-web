import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { startSocialLogin } from '@/features/login';

import { useLogin } from './use-login';

const show = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/features/login', () => ({
  returnAfterLogin: vi.fn(),
  startSocialLogin: vi.fn(),
}));

describe('useLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(startSocialLogin).mockResolvedValue();
  });

  it('카카오로 시작하면 약관 동의를 묻지 않고 카카오 로그인을 시작한다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.startKakao();

    expect(startSocialLogin).toHaveBeenCalledExactlyOnceWith('kakao');
  });

  it('구글로 시작하면 구글 로그인을 시작한다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.startGoogle();

    expect(startSocialLogin).toHaveBeenCalledExactlyOnceWith('google');
  });

  it('카카오 로그인을 시작하는 중에 구글을 눌러도 다시 시작하지 않는다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.startKakao();
    result.current.startGoogle();

    expect(startSocialLogin).toHaveBeenCalledExactlyOnceWith('kakao');
  });

  it('카카오 로그인을 시작하는 중에 다시 누르면 다시 시작하지 않는다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.startKakao();
    result.current.startKakao();

    expect(startSocialLogin).toHaveBeenCalledTimes(1);
  });

  it('구글 로그인을 시작하지 못하면 안내를 표시하고 다시 시작할 수 있다.', async () => {
    vi.mocked(startSocialLogin).mockRejectedValueOnce(new Error('unavailable'));
    const { result } = renderHook(() => useLogin());

    result.current.startGoogle();
    await waitFor(() => expect(show).toHaveBeenCalledTimes(1));
    result.current.startGoogle();

    expect(startSocialLogin).toHaveBeenCalledTimes(2);
  });

  it('주소에 예시 정지 계정 값이 있어도 카카오 로그인을 시작한다.', () => {
    history.replaceState(null, '', '/login?demo=suspended');
    const { result } = renderHook(() => useLogin());

    result.current.startKakao();

    expect(startSocialLogin).toHaveBeenCalledTimes(1);
    history.replaceState(null, '', '/');
  });
});
