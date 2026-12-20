import { act, renderHook, waitFor } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';

import { useLogout } from './use-logout';

const show = vi.fn();
const push = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/entities/user', () => ({
  clearReturnTo: vi.fn(),
  clearUser: vi.fn(),
  logoutSession: vi.fn(),
}));

const httpError = (status: number) =>
  new HTTPError(
    new Response(null, { status }),
    new Request('http://localhost/api/auth/logout'),
    {} as never,
  );

describe('useLogout', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['네트워크 오류', new TypeError('Failed to fetch')],
    ['서버 오류', httpError(503)],
  ])('%s이면 로그인 상태를 유지하고 안내한다', async (_, error) => {
    vi.mocked(logoutSession).mockRejectedValue(error);
    const { result } = renderHook(() => useLogout());

    act(() => result.current.logoutAndForget());

    await waitFor(() =>
      expect(show).toHaveBeenCalledWith('로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.'),
    );
    expect(clearUser).not.toHaveBeenCalled();
    expect(clearReturnTo).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('이미 로그인이 만료되었으면 로그아웃된 것으로 처리한다', async () => {
    vi.mocked(logoutSession).mockRejectedValue(httpError(401));
    const { result } = renderHook(() => useLogout());

    act(() => result.current.logout());

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(clearUser).toHaveBeenCalledOnce();
    expect(show).not.toHaveBeenCalled();
  });

  it('로그아웃에 성공하면 로그인 상태를 지우고 첫 화면으로 이동한다', async () => {
    vi.mocked(logoutSession).mockResolvedValue();
    const { result } = renderHook(() => useLogout());

    act(() => result.current.logoutAndForget());

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(clearUser).toHaveBeenCalledOnce();
    expect(clearReturnTo).toHaveBeenCalledOnce();
  });
});
