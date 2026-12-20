import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';
import { copyLink } from '@/shared/lib/clipboard';

import type { PaperAccess } from './paper-access';
import { usePaperShare } from './use-paper-share';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn() } }));
vi.mock('@/shared/lib/clipboard', () => ({ copyLink: vi.fn(() => Promise.resolve(true)) }));

const ACCESS: PaperAccess = {
  paper: null,
  group: null,
  shareToken: 'token',
  mine: false,
  owner: false,
};

function setup(access: PaperAccess, pending = false) {
  const notify = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => usePaperShare({ access, pending, notify }), { wrapper });
  return { result, notify };
}

describe('usePaperShare', () => {
  beforeEach(() => vi.clearAllMocks());

  it('만든 사람이 아니어도 닫힌 링크는 복사하지 않고 안내한다', async () => {
    const response = new Response(null, { status: 404 });
    vi.mocked(http.get).mockRejectedValue(
      new HTTPError(response, new Request('http://localhost'), {} as never),
    );
    const { result, notify } = setup(ACCESS);

    await waitFor(() => {
      act(() => result.current.copy());
      expect(notify).toHaveBeenLastCalledWith(
        '공유 링크가 닫혀 있어요. 롤링 페이퍼를 만든 사람에게 링크를 열어 달라고 해 주세요.',
      );
    });
    expect(copyLink).not.toHaveBeenCalled();
  });

  it('재발급하는 동안 기존 링크를 복사하지 않는다', async () => {
    vi.mocked(http.get).mockResolvedValue({} as never);
    const { result, notify } = setup({ ...ACCESS, owner: true }, true);
    await act(() => new Promise((done) => setTimeout(done)));

    act(() => result.current.copy());

    expect(copyLink).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith('링크 상태를 확인하고 있어요. 잠시 후 다시 눌러 주세요.');
  });
});
