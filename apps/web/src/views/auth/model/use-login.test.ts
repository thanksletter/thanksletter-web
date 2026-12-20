import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { startKakaoLogin } from '@/features/login';

import { useLogin } from './use-login';

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show: vi.fn(), hide: vi.fn() }) }));
vi.mock('@/features/login', () => ({
  returnAfterLogin: vi.fn(),
  startKakaoLogin: vi.fn(),
}));

describe('useLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(startKakaoLogin).mockResolvedValue();
  });

  it('카카오로 시작하면 약관 동의를 묻지 않고 카카오 로그인을 시작한다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.start();

    expect(startKakaoLogin).toHaveBeenCalledTimes(1);
  });

  it('카카오 로그인을 시작하는 중에 다시 누르면 다시 시작하지 않는다.', () => {
    const { result } = renderHook(() => useLogin());

    result.current.start();
    result.current.start();

    expect(startKakaoLogin).toHaveBeenCalledTimes(1);
  });

  it('주소에 예시 정지 계정 값이 있어도 카카오 로그인을 시작한다.', () => {
    history.replaceState(null, '', '/login?demo=suspended');
    const { result } = renderHook(() => useLogin());

    result.current.start();

    expect(startKakaoLogin).toHaveBeenCalledTimes(1);
    history.replaceState(null, '', '/');
  });
});
