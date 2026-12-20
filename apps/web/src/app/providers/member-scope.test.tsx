import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearUser, saveUser } from '@/entities/user';

import { MemberScope } from './member-scope';
import { QueryProvider } from './query-provider';

const USER_KEY = 'thanksletter.demo.user';
const STATS_KEY = ['users', 'me', 'stats'];
const PAPERS_KEY = ['rolling-papers', 'list'];

const fetchStats = vi.fn<() => Promise<string>>();
let client: QueryClient;
let finishSaving: () => void;

function CurrentClient() {
  const current = useQueryClient();
  useEffect(() => {
    client = current;
  }, [current]);
  return null;
}

function SaveNote() {
  const current = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => new Promise<void>((resolve) => (finishSaving = resolve)),
    onSuccess: () => current.setQueryData(PAPERS_KEY, ['회원1 포스트잇']),
  });
  return (
    <button type="button" onClick={() => mutate()}>
      저장
    </button>
  );
}

function Stats() {
  const { data } = useQuery({ queryKey: STATS_KEY, queryFn: fetchStats, staleTime: Infinity });
  return <p>{data ?? '조회 중'}</p>;
}

function Memo() {
  const [text, setText] = useState('');
  return <input aria-label="설명" value={text} onChange={(event) => setText(event.target.value)} />;
}

const typeMemo = (value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: '설명' }), { target: { value } });

const renderApp = () =>
  render(
    <QueryProvider>
      <CurrentClient />
      <MemberScope>
        <Stats />
        <Memo />
        <SaveNote />
      </MemberScope>
    </QueryProvider>,
  );

const changeInOtherTab = (userSeq: number) =>
  act(() => {
    localStorage.setItem(USER_KEY, JSON.stringify({ name: `회원${userSeq}`, userSeq }));
    window.dispatchEvent(new StorageEvent('storage', { key: USER_KEY }));
  });

describe('MemberScope', () => {
  beforeEach(() => {
    localStorage.clear();
    fetchStats.mockReset().mockResolvedValueOnce('회원1 통계').mockResolvedValue('다시 받은 통계');
  });
  afterEach(() => {
    cleanup();
    client.clear();
    history.replaceState(null, '', '/');
  });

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

  it('회원이 바뀌면 이전 회원이 열어 둔 화면의 입력을 비운다', async () => {
    saveUser('회원1', 1);
    renderApp();
    typeMemo('회원1의 메모');

    changeInOtherTab(2);

    await waitFor(() => expect(screen.getByRole('textbox', { name: '설명' })).toHaveValue(''));
  });

  it('로그아웃하면 이전 회원이 열어 둔 화면의 입력을 비운다', async () => {
    saveUser('회원1', 1);
    renderApp();
    typeMemo('회원1의 메모');

    act(() => clearUser());

    await waitFor(() => expect(screen.getByRole('textbox', { name: '설명' })).toHaveValue(''));
  });

  it('편지 작성 화면은 로그인이 끊겨도 유지하고 다른 회원이 로그인하면 비운다', async () => {
    history.replaceState(null, '', '/write');
    saveUser('회원1', 1);
    renderApp();
    typeMemo('작성 중인 편지');

    act(() => clearUser());
    expect(screen.getByRole('textbox', { name: '설명' })).toHaveValue('작성 중인 편지');
    changeInOtherTab(1);
    expect(screen.getByRole('textbox', { name: '설명' })).toHaveValue('작성 중인 편지');
    changeInOtherTab(2);

    await waitFor(() => expect(screen.getByRole('textbox', { name: '설명' })).toHaveValue(''));
  });

  it('저장하는 동안 회원이 바뀌면 이전 회원의 응답을 새 회원의 조회 결과에 반영하지 않는다', async () => {
    saveUser('회원1', 1);
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await waitFor(() => expect(finishSaving).toBeDefined());

    changeInOtherTab(2);
    await screen.findByText('다시 받은 통계');
    client.setQueryData(PAPERS_KEY, ['회원2 포스트잇']);
    await act(async () => {
      finishSaving();
      await Promise.resolve();
    });

    expect(client.getQueryData(PAPERS_KEY)).toEqual(['회원2 포스트잇']);
  });
});
