import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { cachedPapers, type ListedPaper, paperListQuery } from '@/entities/rolling-paper';

import { useDeleteRollingPaper } from './use-delete-rolling-paper';

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  remove: vi.fn(),
  toast: { show: vi.fn(), hide: vi.fn() },
}));

vi.mock('@/shared/api/api-client', () => ({
  http: { post: mocks.post, delete: mocks.remove },
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));

const paperOf = (key: string, owner: boolean): ListedPaper => ({
  key,
  paperId: `${key}-id`,
  kind: owner ? 'group' : 'shared',
  name: key,
  desc: '',
  background: { paint: 'mint', pattern: 'grid' },
  owner,
  notes: [],
});

function setup(papers: ListedPaper[]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(paperListQuery().queryKey, papers);
  const onChange = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useDeleteRollingPaper(onChange), { wrapper });
  return { queryClient, onChange, remove: result.current };
}

describe('useDeleteRollingPaper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.post.mockResolvedValue(undefined);
    mocks.remove.mockResolvedValue(undefined);
  });

  it('내가 만든 롤링 페이퍼는 삭제하고 되돌리기를 보여 준다', async () => {
    const { queryClient, onChange, remove } = setup([paperOf('mine', true)]);

    await act(() => remove('mine'));

    expect(mocks.remove).toHaveBeenCalledWith(expect.stringContaining('mine-id'));
    expect(mocks.post).not.toHaveBeenCalled();
    expect(cachedPapers(queryClient)).toEqual([]);
    expect(onChange).toHaveBeenCalled();
    expect(mocks.toast.show).toHaveBeenCalledWith(
      '롤링 페이퍼를 삭제했어요.',
      '되돌리기',
      expect.any(Function),
    );
  });

  it('내가 만들지 않은 롤링 페이퍼는 나가고 목록에서 뺀다', async () => {
    const { queryClient, onChange, remove } = setup([
      paperOf('shared', false),
      paperOf('mine', true),
    ]);

    await act(() => remove('shared'));

    expect(mocks.post).toHaveBeenCalledWith(expect.stringMatching(/shared-id\/leave$/));
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(cachedPapers(queryClient).map((paper) => paper.key)).toEqual(['mine']);
    expect(onChange).toHaveBeenCalled();
    expect(mocks.toast.show).toHaveBeenCalledWith('롤링 페이퍼에서 나갔어요.');
  });

  it('나가기에 실패하면 오류를 보여 주고 목록을 유지한다', async () => {
    mocks.post.mockRejectedValue(new Error('권한이 없습니다.'));
    const { queryClient, onChange, remove } = setup([paperOf('shared', false)]);

    await act(() => remove('shared'));

    expect(cachedPapers(queryClient).map((paper) => paper.key)).toEqual(['shared']);
    expect(onChange).not.toHaveBeenCalled();
    expect(mocks.toast.show).toHaveBeenCalledTimes(1);
  });
});
