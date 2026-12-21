import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useInvite } from './use-invite';

const CODE = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const mocks = vi.hoisted(() => ({
  params: new URLSearchParams(),
  session: { signedIn: true, name: '민준', suspended: false },
  fetchFriendInviter: vi.fn(),
  acceptFriendInvitation: vi.fn(),
  writeTo: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useSearchParams: () => mocks.params }));
vi.mock('@/entities/user', () => ({ useDemoSession: () => mocks.session }));
vi.mock('@/entities/friend', () => ({
  toneOf: (userSeq: number) => (userSeq % 6) + 1,
  inviterQuery: (code: string) => ({
    queryKey: ['friend-inviter', code],
    queryFn: () => mocks.fetchFriendInviter(code) as Promise<unknown>,
    retry: false,
  }),
  acceptFriendInvitation: mocks.acceptFriendInvitation,
}));
vi.mock('@/features/login', () => ({ returnAfterLogin: vi.fn() }));
vi.mock('@/features/share-invite', () => ({ useInviteCopy: () => ({}) }));
vi.mock('@/features/start-writing', () => ({ writeTo: mocks.writeTo }));

const httpError = (status: number) =>
  new HTTPError(
    new Response(null, { status }),
    new Request('http://localhost/api/friends/invitations'),
    {} as never,
  );

function renderInviteWithClient(search: string) {
  mocks.params = new URLSearchParams(search);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, ...renderHook(() => useInvite(), { wrapper }) };
}

function renderInvite(search: string) {
  mocks.params = new URLSearchParams(search);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useInvite(), { wrapper });
}

describe('친구 초대 페이지', () => {
  beforeEach(() => {
    mocks.session = { signedIn: true, name: '민준', suspended: false };
    mocks.fetchFriendInviter.mockReset().mockResolvedValue({
      inviterUserSeq: 7,
      nickname: '지민',
      own: false,
      friend: false,
    });
    mocks.acceptFriendInvitation.mockReset();
    mocks.writeTo.mockReset();
  });

  it('초대 코드 형식이 아니면 서버에 묻지 않고 사용할 수 없는 링크로 보여 준다', () => {
    const { result } = renderInvite('code=m1nseo');

    expect(result.current.view?.state).toBe('invalid');
    expect(mocks.fetchFriendInviter).not.toHaveBeenCalled();
  });

  it('로그인하지 않았으면 로그인 후 친구 맺기를 안내한다', () => {
    mocks.session = { signedIn: false, name: '', suspended: false };

    const { result } = renderInvite(`code=${CODE}`);

    expect(result.current.view?.title).toBe('친구 초대를 받았어요');
    expect(mocks.fetchFriendInviter).not.toHaveBeenCalled();
  });

  it.each([400, 404])('서버가 %i로 응답하면 사용할 수 없는 링크로 보여 준다', async (status) => {
    mocks.fetchFriendInviter.mockRejectedValue(httpError(status));

    const { result } = renderInvite(`code=${CODE}`);

    await waitFor(() => expect(result.current.view?.state).toBe('invalid'));
  });

  it.each([
    ['서버 오류', httpError(503)],
    ['연결 오류', new TypeError('Failed to fetch')],
  ])('%s로 조회하지 못하면 만료로 안내하지 않고 다시 시도한다', async (_name, error) => {
    mocks.fetchFriendInviter.mockRejectedValueOnce(error);
    const { result } = renderInvite(`code=${CODE}`);
    await waitFor(() => expect(result.current.view?.state).toBe('failed'));

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.view?.state).toBe('ask'));
  });

  it('조회에 성공한 뒤 다시 조회해 404를 받으면 사용할 수 없는 링크로 보여 준다', async () => {
    const { result, client } = renderInviteWithClient(`code=${CODE}`);
    await waitFor(() => expect(result.current.view?.state).toBe('ask'));
    mocks.fetchFriendInviter.mockRejectedValue(httpError(404));

    await act(() => client.refetchQueries({ queryKey: ['friend-inviter', CODE] }));

    await waitFor(() => expect(result.current.view?.state).toBe('invalid'));
  });

  it('친구 맺기를 누르면 서버에 수락을 요청하고 결과를 보여 준다', async () => {
    mocks.acceptFriendInvitation.mockResolvedValue('FRIEND');
    const { result } = renderInvite(`code=${CODE}`);
    await waitFor(() => expect(result.current.view?.state).toBe('ask'));

    act(() => result.current.accept());

    await waitFor(() => expect(result.current.view?.title).toBe('지민 님과 친구가 됐어요'));
    expect(mocks.acceptFriendInvitation).toHaveBeenCalledWith(CODE);
  });

  it('수락에 실패하면 친구 맺기 화면에 오류 문구를 보여 준다', async () => {
    mocks.acceptFriendInvitation.mockRejectedValue(new Error('failed'));
    const { result } = renderInvite(`code=${CODE}`);
    await waitFor(() => expect(result.current.view?.state).toBe('ask'));

    act(() => result.current.accept());

    await waitFor(() =>
      expect(result.current.view?.body).toBe(
        '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.',
      ),
    );
  });

  it('미리 보기에서 친구 맺기를 누르면 서버에 요청하지 않는다', async () => {
    mocks.fetchFriendInviter.mockResolvedValue({
      inviterUserSeq: 7,
      nickname: '지민',
      own: true,
      friend: false,
    });
    const { result } = renderInvite(`code=${CODE}&preview`);
    await waitFor(() => expect(result.current.view?.state).toBe('ask'));

    act(() => result.current.accept());

    expect(result.current.view?.body).toBe('미리 보기라 실제로 친구가 되지는 않아요.');
    expect(mocks.acceptFriendInvitation).not.toHaveBeenCalled();
  });

  it('편지 쓰기를 누르면 초대한 사람에게 편지를 쓴다', async () => {
    const { result } = renderInvite(`code=${CODE}`);
    await waitFor(() => expect(result.current.inviter).not.toBeNull());

    result.current.write();

    expect(mocks.writeTo).toHaveBeenCalledWith({ name: '지민', uid: '7', tone: 2 });
  });

  it('로그인 링크에 초대 페이지로 돌아올 주소를 담는다', () => {
    const { result } = renderInvite(`code=${CODE}`);

    expect(result.current.loginHref).toBe(
      `/login?next=${encodeURIComponent(`/friends/invite?code=${CODE}`)}`,
    );
  });

  it('미리 보기 주소로 들어오면 로그인 후에도 미리 보기로 돌아온다', () => {
    const { result } = renderInvite(`code=${CODE}&preview`);

    expect(result.current.loginHref).toBe(
      `/login?next=${encodeURIComponent(`/friends/invite?code=${CODE}&preview=`)}`,
    );
  });
});
