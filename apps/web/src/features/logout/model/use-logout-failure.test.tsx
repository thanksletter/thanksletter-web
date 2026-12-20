import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { clearReturnTo, clearUser, logoutSession } from '@/entities/user';

import { useLogout } from './use-logout';

const show = vi.fn();
const push = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/entities/user', async (importOriginal) => ({
  ...(await importOriginal<object>()),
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

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe('useLogout 실패', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['네트워크 오류', new TypeError('Failed to fetch')],
    ['서버 오류', httpError(503)],
  ])('%s이면 로그인 상태를 유지하고 안내한다', async (_, error) => {
    vi.mocked(logoutSession).mockRejectedValue(error);
    const { result } = renderHook(() => useLogout(), { wrapper });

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
    const { result } = renderHook(() => useLogout(), { wrapper });

    act(() => result.current.logout());

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(clearUser).toHaveBeenCalledOnce();
    expect(show).not.toHaveBeenCalled();
  });
});
