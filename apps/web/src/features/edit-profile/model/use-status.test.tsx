import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { myProfileQuery, readStatus, saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { useStatus } from './use-status';

const show = vi.fn();
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), put: vi.fn() } }));

async function setup(statusMessage?: string | null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  vi.mocked(http.get).mockReturnValue({
    json: () => Promise.resolve({ code: 200, message: '', data: { userSeq: 1, statusMessage } }),
  } as never);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useStatus(), { wrapper });
  await waitFor(() => expect(client.getQueryData(myProfileQuery().queryKey)).toBeDefined());
  return hook;
}

describe('useStatus', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.clearAllMocks();
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('서버의 상태 메시지를 표시하고 바꾼 값을 서버에 저장한다', async () => {
    const { result } = await setup('서버 상태');
    await waitFor(() => expect(result.current.status).toBe('서버 상태'));

    await act(async () => expect(await result.current.saveStatus(' 새 상태 ')).toBe(true));

    expect(http.put).toHaveBeenCalledWith('/api/users/settings/status-message', {
      json: { statusMessage: '새 상태' },
    });
    expect(result.current.status).toBe('새 상태');
    expect(readStatus()).toBe('새 상태');
  });

  it('저장에 실패하면 안내하고 이전 상태 메시지로 되돌린다', async () => {
    const { result } = await setup('서버 상태');
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(false));

    expect(show).toHaveBeenCalled();
    expect(result.current.status).toBe('서버 상태');
  });

  it('상태 메시지를 지원하지 않는 이전 서버에서는 브라우저에 저장한다', async () => {
    const { result } = await setup();

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(true));

    expect(http.put).not.toHaveBeenCalled();
    expect(result.current.status).toBe('새 상태');
  });

  it('먼저 보낸 저장이 늦게 실패해도 나중에 성공한 상태 메시지를 유지한다', async () => {
    const { result } = await setup('서버 상태');
    let failFirst: (error: Error) => void = () => undefined;
    vi.mocked(http.put)
      .mockImplementationOnce(() => new Promise((_, reject) => (failFirst = reject)) as never)
      .mockResolvedValueOnce(undefined as never);

    let first: Promise<boolean> = Promise.resolve(true);
    act(() => {
      first = result.current.saveStatus('첫 상태');
    });
    await waitFor(() => expect(http.put).toHaveBeenCalledOnce());
    await act(async () => expect(await result.current.saveStatus('두 번째 상태')).toBe(true));
    await act(async () => {
      failFirst(new Error('실패'));
      await first;
    });

    expect(result.current.status).toBe('두 번째 상태');
  });
});
