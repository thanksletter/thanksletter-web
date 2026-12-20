import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearUser, saveUser } from '@/entities/user';

import { MemberCacheReset } from './member-cache-reset';

const USER_KEY = 'thanksletter.demo.user';
const STATS_KEY = ['users', 'me', 'stats'];
const PAPERS_KEY = ['rolling-papers', 'list'];

const fetchStats = vi.fn<() => Promise<string>>();
let client: QueryClient;

function Stats() {
  const { data } = useQuery({ queryKey: STATS_KEY, queryFn: fetchStats, staleTime: Infinity });
  return <p>{data ?? '조회 중'}</p>;
}

const renderApp = () =>
  render(
    <QueryClientProvider client={client}>
      <Stats />
      <MemberCacheReset />
    </QueryClientProvider>,
  );

const changeInOtherTab = (userSeq: number) =>
  act(() => {
    localStorage.setItem(USER_KEY, JSON.stringify({ name: `회원${userSeq}`, userSeq }));
    window.dispatchEvent(new StorageEvent('storage', { key: USER_KEY }));
  });

describe('MemberCacheReset', () => {
  beforeEach(() => {
    localStorage.clear();
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    fetchStats.mockReset().mockResolvedValueOnce('회원1 통계').mockResolvedValue('다시 받은 통계');
  });
  afterEach(cleanup);

  it('다른 탭에서 회원이 바뀌면 이전 회원의 조회 결과를 비우고 다시 조회한다', async () => {
    saveUser('회원1', 1);
    renderApp();
    await screen.findByText('회원1 통계');
    client.setQueryData(PAPERS_KEY, ['회원1 롤링 페이퍼']);

    changeInOtherTab(2);

    expect(await screen.findByText('다시 받은 통계')).toBeInTheDocument();
    expect(client.getQueryData(PAPERS_KEY)).toBeUndefined();
  });

  it('로그아웃하면 조회 결과를 비운다', async () => {
    saveUser('회원1', 1);
    renderApp();
    await screen.findByText('회원1 통계');
    client.setQueryData(PAPERS_KEY, ['회원1 롤링 페이퍼']);

    act(() => clearUser());

    await waitFor(() => expect(client.getQueryData(PAPERS_KEY)).toBeUndefined());
  });

  it('로그인하지 않은 화면에서 로그인하거나 이름만 바꾸면 조회 결과를 유지한다', async () => {
    renderApp();
    await screen.findByText('회원1 통계');
    client.setQueryData(PAPERS_KEY, ['회원1 롤링 페이퍼']);

    act(() => saveUser('회원1', 1));
    act(() => saveUser('새 이름'));

    expect(client.getQueryData(PAPERS_KEY)).toEqual(['회원1 롤링 페이퍼']);
    expect(fetchStats).toHaveBeenCalledOnce();
  });
});
