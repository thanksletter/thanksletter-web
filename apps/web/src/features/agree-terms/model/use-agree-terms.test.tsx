import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { agreeTerms, REQUIRED_TERMS_CODES } from '@/entities/user';

import { useAgreeTerms } from './use-agree-terms';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/user', () => ({
  agreeTerms: vi.fn(),
  REQUIRED_TERMS_CODES: ['SERVICE', 'PRIVACY'],
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useAgreeTerms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('동의하면 필수 약관 코드를 모두 보내고 다음 단계를 실행한다.', async () => {
    vi.mocked(agreeTerms).mockResolvedValue();
    const onAgreed = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAgreeTerms(onAgreed), { wrapper });

    result.current.agree();

    await waitFor(() => expect(onAgreed).toHaveBeenCalled());
    expect(agreeTerms).toHaveBeenCalledWith(REQUIRED_TERMS_CODES);
  });

  it('동의 저장에 실패하면 다음 단계를 실행하지 않고 오류를 알린다.', async () => {
    vi.mocked(agreeTerms).mockRejectedValue(new Error('실패'));
    const onAgreed = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAgreeTerms(onAgreed), { wrapper });

    result.current.agree();

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(onAgreed).not.toHaveBeenCalled();
  });

  it('동의 후 다음 단계가 끝날 때까지 처리 중 상태를 유지한다.', async () => {
    vi.mocked(agreeTerms).mockResolvedValue();
    let finish = () => undefined as void;
    const onAgreed = vi.fn(() => new Promise<void>((done) => (finish = done)));
    const { result } = renderHook(() => useAgreeTerms(onAgreed), { wrapper });

    result.current.agree();

    await waitFor(() => expect(onAgreed).toHaveBeenCalled());
    expect(result.current.pending).toBe(true);
    finish();
    await waitFor(() => expect(result.current.pending).toBe(false));
  });
});
