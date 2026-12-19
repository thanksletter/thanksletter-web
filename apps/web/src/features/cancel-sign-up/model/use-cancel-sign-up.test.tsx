import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { cancelSignUp, clearAll } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { useCancelSignUp } from './use-cancel-sign-up';

const show = vi.fn();
const replace = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/entities/user', () => ({ cancelSignUp: vi.fn(), clearAll: vi.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useCancelSignUp', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('약관에 동의하지 않으면 가입을 취소하고 로그인하지 않은 상태로 홈으로 이동한다.', async () => {
    vi.mocked(cancelSignUp).mockResolvedValue();
    const { result } = renderHook(() => useCancelSignUp(), { wrapper });

    result.current.cancel();

    await waitFor(() => expect(replace).toHaveBeenCalledWith(routes.home));
    expect(clearAll).toHaveBeenCalled();
  });

  it('가입 취소에 실패하면 홈으로 이동하지 않고 오류를 알린다.', async () => {
    vi.mocked(cancelSignUp).mockRejectedValue(new Error('실패'));
    const { result } = renderHook(() => useCancelSignUp(), { wrapper });

    result.current.cancel();

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(clearAll).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
