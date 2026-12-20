import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cachedPaper,
  paperQuery,
  shareLinkQuery,
  type StoredPaper,
} from '@/entities/rolling-paper';
import { http } from '@/shared/api/api-client';

import { useShareLinkSettings } from './use-share-link-settings';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));

const PAPER = {
  key: 'mine',
  paperId: 'paper00001',
  owner: true,
  shareToken: 'old',
  notes: [],
} as unknown as StoredPaper;

const tokenResponse = (shareToken: string) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data: { shareToken } }) }) as never;

function setup(paper: StoredPaper = PAPER) {
  const client = new QueryClient();
  client.setQueryData(paperQuery(paper.key).queryKey, paper);
  client.setQueryData(shareLinkQuery('old').queryKey, true);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useShareLinkSettings(paper), { wrapper });
  return {
    client,
    result,
    linkOpen: (token: string) => client.getQueryData(shareLinkQuery(token).queryKey),
  };
}

describe('useShareLinkSettings', () => {
  beforeEach(() => vi.resetAllMocks());

  it('링크를 닫으면 서버에 저장하고 닫힌 상태로 표시한다', async () => {
    vi.mocked(http.put).mockResolvedValue({} as never);
    const { result, linkOpen } = setup();

    act(() => result.current.changeOpen(false));

    await waitFor(() => expect(result.current.message.text).toBe('공유 링크를 닫았어요.'));
    expect(http.put).toHaveBeenCalledWith('/api/rolling-papers/paper00001/link-status', {
      json: { linkStatus: 'CLOSED' },
    });
    expect(linkOpen('old')).toBe(false);
  });

  it('변경하는 동안 시작한 이전 상태 조회가 늦게 도착해도 변경한 상태를 유지한다', async () => {
    let save = (_response: never) => {};
    let read = (_response: never) => {};
    vi.mocked(http.put).mockReturnValue(new Promise((done) => (save = done)) as never);
    vi.mocked(http.get).mockReturnValue(new Promise((done) => (read = done)) as never);
    const { client, result, linkOpen } = setup();
    act(() => result.current.changeOpen(false));
    await waitFor(() => expect(http.put).toHaveBeenCalled());

    const reading = client.fetchQuery(shareLinkQuery('old')).catch(() => undefined);
    await act(() => Promise.resolve(save({} as never)));
    await waitFor(() => expect(linkOpen('old')).toBe(false));
    read({} as never);
    await reading;
    await act(() => new Promise((done) => setTimeout(done)));

    expect(linkOpen('old')).toBe(false);
  });

  it('링크 상태를 변경하지 못하면 이전 상태를 유지하고 오류를 표시한다', async () => {
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));
    const { result, linkOpen } = setup();

    act(() => result.current.changeOpen(false));

    await waitFor(() => expect(result.current.message.failed).toBe(true));
    expect(linkOpen('old')).toBe(true);
  });

  it('재발급하면 새 링크를 복사 대상으로 바꾸고 열림 상태를 유지한다', async () => {
    vi.mocked(http.post).mockReturnValue(tokenResponse('new'));
    const { client, result, linkOpen } = setup();

    act(() => result.current.reissue());

    await waitFor(() => expect(result.current.message.text).toMatch('링크를 재발급했어요.'));
    expect(http.post).toHaveBeenCalledWith('/api/rolling-papers/paper00001/share-token');
    expect(cachedPaper(client, 'mine')?.shareToken).toBe('new');
    expect(linkOpen('new')).toBe(true);
  });

  it('재발급하는 동안 이전 링크가 닫힌 것으로 조회돼도 새 링크의 상태를 유지한다', async () => {
    let finish = (_response: never) => {};
    vi.mocked(http.post).mockReturnValue({
      json: () => new Promise((done) => (finish = done)),
    } as never);
    const { client, result, linkOpen } = setup();
    act(() => result.current.reissue());
    await waitFor(() => expect(http.post).toHaveBeenCalled());

    client.setQueryData(shareLinkQuery('old').queryKey, false);
    finish({ code: 200, message: '', data: { shareToken: 'new' } } as never);

    await waitFor(() => expect(result.current.message.text).toMatch('링크를 재발급했어요.'));
    expect(linkOpen('new')).toBe(true);
  });

  it('소유자가 아니면 링크를 관리할 수 없다', () => {
    const { result } = setup({ ...PAPER, owner: false });

    act(() => result.current.changeOpen(false));

    expect(result.current.shareToken).toBeNull();
    expect(http.put).not.toHaveBeenCalled();
  });
});
