import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MINE, paperQuery, shareLinkQuery, type StoredPaper } from '@/entities/rolling-paper';

import { EMPTY_ACCESS } from './paper-access';
import type { SharePrompt } from './paper-guide';
import { useSharePrompt } from './use-share-prompt';

const copyLink = vi.hoisted(() => vi.fn(() => Promise.resolve(true)));
vi.mock('@/shared/lib/clipboard', () => ({ copyLink }));

const MINE_TOKEN = 'MineMineMineMineMineMineMineMine';
const GROUP_TOKEN = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

function setup(prompt: SharePrompt) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(paperQuery(MINE).queryKey, { shareToken: MINE_TOKEN } as StoredPaper);
  queryClient.setQueryData(shareLinkQuery(MINE_TOKEN).queryKey, true);
  queryClient.setQueryData(shareLinkQuery(GROUP_TOKEN).queryKey, true);
  const notify = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useSharePrompt({ prompt, access: EMPTY_ACCESS, notify }), {
    wrapper,
  });
  return { result, notify };
}

describe('useSharePrompt', () => {
  afterEach(() => {
    cleanup();
    copyLink.mockClear();
  });

  it('개인 롤링 페이퍼 권유에서는 내 롤링 페이퍼 링크를 복사한다', async () => {
    const { result, notify } = setup({ kind: 'mine' });

    act(() => result.current.copy());

    await vi.waitFor(() => expect(notify).toHaveBeenCalled());
    expect(copyLink).toHaveBeenCalledWith(expect.stringContaining(`?link=${MINE_TOKEN}`), null, {
      hideOnBlur: true,
    });
    expect(notify).toHaveBeenCalledWith(
      expect.stringContaining('내 롤링 페이퍼 링크를 복사했어요'),
    );
  });

  it('함께 쓰는 롤링 페이퍼 권유에서는 그 롤링 페이퍼 링크를 복사한다', async () => {
    const { result, notify } = setup({ kind: 'group', shareToken: GROUP_TOKEN });

    act(() => result.current.copy());
    await vi.waitFor(() => expect(notify).toHaveBeenCalled());

    expect(copyLink).toHaveBeenCalledWith(expect.stringContaining(`?link=${GROUP_TOKEN}`), null, {
      hideOnBlur: true,
    });
  });
});
