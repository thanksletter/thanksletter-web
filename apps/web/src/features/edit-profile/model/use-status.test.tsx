import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  myProfileQuery,
  readBrowserStatus,
  saveStatus as saveBrowserStatus,
  saveUser,
  useMyStatus,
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
  const hook = renderHook(() => ({ ...useStatus(), myStatus: useMyStatus() }), { wrapper });
  await waitFor(() => expect(client.getQueryData(myProfileQuery().queryKey)).toBeDefined());
  return Object.assign(hook, { client });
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
    await waitFor(() => expect(result.current.status).toBe('새 상태'));
    expect(result.current.myStatus).toBe('새 상태');
  });

  it('저장에 실패하면 안내하고 이전 상태 메시지로 되돌린다', async () => {
    const { result } = await setup('서버 상태');
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(false));

    expect(show).toHaveBeenCalled();
    expect(result.current.status).toBe('서버 상태');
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

  it('저장에 성공하면 옮기지 못한 브라우저 상태 메시지를 지운다', async () => {
    saveBrowserStatus('브라우저 상태');
    const { result } = await setup(null);
    expect(result.current.status).toBe('');

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(true));

    expect(readBrowserStatus()).toBe('');
  });

  it('저장 전에 시작한 내 정보 조회가 늦게 끝나도 다른 화면에 저장한 상태 메시지를 표시한다', async () => {
    const { result, client } = await setup('서버 상태');
    let arrive: () => void = () => undefined;
    vi.mocked(http.get).mockReturnValue({
      json: () =>
        new Promise((done) => {
          arrive = () =>
            done({ code: 200, message: '', data: { userSeq: 1, statusMessage: '서버 상태' } });
        }),
    } as never);
    act(() => {
      void client.refetchQueries({ queryKey: myProfileQuery().queryKey });
    });

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(true));
    act(() => arrive());

    await waitFor(() => expect(result.current.status).toBe('새 상태'));
    expect(result.current.myStatus).toBe('새 상태');
  });

  it('저장하는 동안 시작한 내 정보 조회가 저장 뒤에 도착해도 저장한 상태 메시지를 표시한다', async () => {
    const { result, client } = await setup('서버 상태');
    let finishSave: () => void = () => undefined;
    vi.mocked(http.put).mockReturnValueOnce(
      new Promise<void>((done) => (finishSave = done)) as never,
    );
    let arrive: () => void = () => undefined;
    let saving: Promise<boolean> = Promise.resolve(true);
    act(() => {
      saving = result.current.saveStatus('새 상태');
    });
    await waitFor(() => expect(http.put).toHaveBeenCalled());
    vi.mocked(http.get).mockReturnValue({
      json: () =>
        new Promise((done) => {
          arrive = () =>
            done({ code: 200, message: '', data: { userSeq: 1, statusMessage: '서버 상태' } });
        }),
    } as never);
    act(() => {
      void client.refetchQueries({ queryKey: myProfileQuery().queryKey });
    });

    await act(async () => {
      finishSave();
      await saving;
    });
    act(() => arrive());

    await waitFor(() => expect(result.current.status).toBe('새 상태'));
    await new Promise((done) => setTimeout(done, 10));
    expect(result.current.status).toBe('새 상태');
  });

  it('내 정보를 받기 전에는 저장하지 않고 안내한다', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.mocked(http.get).mockReturnValueOnce({ json: () => new Promise(() => undefined) } as never);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useStatus(), { wrapper });

    await act(async () => expect(await result.current.saveStatus('새 상태')).toBe(false));

    expect(http.put).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalled();
    expect(client.isFetching({ queryKey: myProfileQuery().queryKey })).toBe(1);
  });
});
