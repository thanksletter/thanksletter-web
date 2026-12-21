import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  hasServerFields,
  myProfileQuery,
  readStatus,
  saveStatus as saveBrowserStatus,
  saveUser,
} from '@/entities/user';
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

  it('저장하는 동안 다시 저장하면 안내하고 먼저 보낸 저장 결과를 따른다', async () => {
    const { result } = await setup('서버 상태');
    let failFirst: (error: Error) => void = () => undefined;
    vi.mocked(http.put).mockImplementationOnce(
      () => new Promise((_, reject) => (failFirst = reject)) as never,
    );

    let first: Promise<boolean> = Promise.resolve(true);
    act(() => {
      first = result.current.saveStatus('첫 상태');
    });
    await waitFor(() => expect(http.put).toHaveBeenCalledOnce());
    await act(async () => expect(await result.current.saveStatus('두 번째 상태')).toBe(false));
    expect(show).toHaveBeenCalledWith('저장하고 있어요. 잠시 후 다시 시도해 주세요.');
    await act(async () => {
      failFirst(new Error('실패'));
      await first;
    });

    expect(http.put).toHaveBeenCalledOnce();
    await waitFor(() => expect(result.current.status).toBe('서버 상태'));
  });

  it('내 정보에 상태 메시지 항목이 있으면 서버 저장을 지원하는 것으로 기록한다', async () => {
    await setup(null);

    expect(hasServerFields()).toBe(true);
  });

  it('옮기지 못한 브라우저 상태 메시지가 있어도 삭제하면 다시 표시하지 않는다', async () => {
    saveBrowserStatus('브라우저 상태');
    const { result } = await setup(null);
    expect(result.current.status).toBe('브라우저 상태');

    await act(async () => expect(await result.current.saveStatus('')).toBe(true));

    expect(result.current.status).toBe('');
    expect(readStatus()).toBe('');
  });

  it('내 정보를 다시 조회하면 다른 화면의 상태 메시지도 새 값으로 바꾼다', async () => {
    await setup('다른 기기에서 바꾼 상태');

    expect(readStatus()).toBe('다른 기기에서 바꾼 상태');
  });
});
