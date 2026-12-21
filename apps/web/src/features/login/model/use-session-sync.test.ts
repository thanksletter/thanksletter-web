import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearBlocked, clearFriends, syncFriends } from '@/entities/friend';
import {
  clearUser,
  fetchMe,
  hasLoginPending,
  isSignedIn,
  takeLoginPending,
  takeReturnTo,
} from '@/entities/user';
import { notifySessionExpired } from '@/shared/api/session-expired';
import { routes } from '@/shared/config/routes';
import { USER_KEY } from '@/shared/lib/session-user';

import type * as MoveBrowserValues from './move-browser-values';
import { moveStatus } from './move-browser-values';
import { signIn } from './sign-in';
import { useSessionSync } from './use-session-sync';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({
  clearBlocked: vi.fn(),
  clearFriends: vi.fn(),
  syncFriends: vi.fn(),
  newFriendsMessage: (friends: { name: string }[]) =>
    friends.length > 0 ? `${friends[0].name} 님과 친구가 됐어요.` : null,
}));
vi.mock('@/entities/user', () => ({
  clearUser: vi.fn(),
  fetchMe: vi.fn(),
  hasLoginPending: vi.fn(),
  isSignedIn: vi.fn(),
  myProfileQuery: () => ({ queryKey: ['profile'], queryFn: fetchMe }),
  takeLoginPending: vi.fn(),
  takeReturnTo: vi.fn(),
}));
vi.mock('./move-browser-values', async (importOriginal) => ({
  ...(await importOriginal<typeof MoveBrowserValues>()),
  moveMemos: vi.fn(),
  moveStatus: vi.fn(),
}));
vi.mock('./sign-in', () => ({ signIn: vi.fn() }));

const PROFILE = {
  userSeq: 1,
  uid: '00A1B2',
  nickname: '지민',
  profileImageUrl: null,
  profileImageFileId: null,
  friendListPublic: true,
  invitationAutoFriend: true,
  noteNotification: true,
  friendRequestNotification: true,
  postItNotification: true,
  termsAgreed: true,
};

let client: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client }, children);

describe('useSessionSync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client = new QueryClient();
    vi.mocked(isSignedIn).mockReturnValue(false);
    vi.mocked(hasLoginPending).mockReturnValue(true);
    vi.mocked(takeLoginPending).mockReturnValue(true);
    vi.mocked(takeReturnTo).mockReturnValue(null);
    vi.mocked(syncFriends).mockResolvedValue([]);
    vi.mocked(moveStatus).mockResolvedValue(null);
  });

  it('로그인을 마친 사용자가 약관에 동의하지 않았으면 로그인 상태를 지우고 약관 동의 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue({ ...PROFILE, termsAgreed: false });

    renderHook(() => useSessionSync(), { wrapper });

    await waitFor(() => expect(replace).toHaveBeenCalledWith(routes.loginTerms));
    expect(clearUser).toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('로그인을 마친 사용자가 약관에 동의했으면 로그인 상태를 저장하고 첫 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);

    renderHook(() => useSessionSync(), { wrapper });

    await waitFor(() => expect(replace).toHaveBeenCalledWith(routes.home));
    expect(signIn).toHaveBeenCalledWith(PROFILE.nickname, false, PROFILE.userSeq, PROFILE.uid);
    expect(client.getQueryData(['profile'])).toEqual(PROFILE);
  });

  it('로그인한 사용자의 친구 목록을 동기화하고 새로 맺어진 친구를 알린다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(syncFriends).mockResolvedValue([
      { id: '12', name: '나래', uid: '12', tone: 1, sub: '' },
    ]);

    renderHook(() => useSessionSync(), { wrapper });

    await waitFor(() => expect(show).toHaveBeenCalledWith('나래 님과 친구가 됐어요.'));
    expect(syncFriends).toHaveBeenCalledWith(PROFILE.userSeq);
  });

  it('프로필을 조회하는 동안 로그아웃하면 로그인 상태를 복원하지 않는다.', async () => {
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '민준', userSeq: PROFILE.userSeq }));
    let finishLoading: (profile: typeof PROFILE) => void = () => undefined;
    vi.mocked(isSignedIn).mockReturnValue(true);
    vi.mocked(fetchMe).mockReturnValue(
      new Promise((resolve) => {
        finishLoading = resolve;
      }),
    );
    renderHook(() => useSessionSync(), { wrapper });

    localStorage.removeItem(USER_KEY);
    finishLoading(PROFILE);
    await waitFor(() => expect(client.getQueryData(['profile'])).toEqual(PROFILE));
    await Promise.resolve();

    expect(signIn).not.toHaveBeenCalled();
    expect(syncFriends).not.toHaveBeenCalled();
  });

  it('세션이 만료되면 로그인 상태, 친구 정보, 차단 목록을 삭제한다.', () => {
    vi.mocked(hasLoginPending).mockReturnValue(false);
    renderHook(() => useSessionSync(), { wrapper });

    notifySessionExpired();

    expect(clearUser).toHaveBeenCalled();
    expect(clearFriends).toHaveBeenCalled();
    expect(clearBlocked).toHaveBeenCalled();
  });

  it('브라우저 상태 메시지를 옮기는 동안 시작한 조회가 늦게 끝나도 옮긴 값을 표시한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValueOnce({ ...PROFILE, statusMessage: null });
    let moved: (value: string) => void = () => undefined;
    vi.mocked(moveStatus).mockReturnValue(new Promise<string | null>((done) => (moved = done)));
    renderHook(() => useSessionSync(), { wrapper });
    await waitFor(() => expect(moveStatus).toHaveBeenCalled());
    let arrive: () => void = () => undefined;
    vi.mocked(fetchMe).mockReturnValueOnce(
      new Promise((done) => (arrive = () => done({ ...PROFILE, statusMessage: null }))),
    );
    void client.refetchQueries({ queryKey: ['profile'] });

    moved('브라우저 상태');
    await new Promise((done) => setTimeout(done, 0));
    arrive();
    await new Promise((done) => setTimeout(done, 0));

    expect(client.getQueryData<typeof PROFILE>(['profile'])).toMatchObject({
      statusMessage: '브라우저 상태',
    });
  });

  it('새로 맺어진 친구가 없으면 알리지 않는다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);

    renderHook(() => useSessionSync(), { wrapper });

    await waitFor(() => expect(syncFriends).toHaveBeenCalledWith(PROFILE.userSeq));
    expect(show).not.toHaveBeenCalled();
  });

  describe('카카오 로그인을 취소하고 돌아온 경우', () => {
    const unauthorized = () =>
      new HTTPError(
        new Response(null, { status: 401 }),
        new Request('http://localhost/api/users/me'),
        {} as never,
      );

    beforeEach(() => {
      vi.mocked(fetchMe).mockReset();
      vi.mocked(takeReturnTo).mockReturnValue('/friends/invite?code=abc');
      client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    });
    afterEach(() => history.replaceState(null, '', '/'));

    const signedOut = () => {
      notifySessionExpired();
      return Promise.reject(unauthorized());
    };

    it('서버가 취소 값을 보내지 않아도 진행 중 표시를 지우고 보던 화면으로 돌아간다.', async () => {
      vi.mocked(fetchMe).mockImplementation(signedOut);

      renderHook(() => useSessionSync(), { wrapper });

      await waitFor(() => expect(replace).toHaveBeenCalledWith('/friends/invite?code=abc'));
      expect(takeLoginPending).toHaveBeenCalled();
      expect(show).not.toHaveBeenCalled();
    });

    it('로그인 후 실행하려던 동작은 다시 실행하지 않는다.', async () => {
      vi.mocked(takeReturnTo).mockReturnValue('/letter?code=r2Hm&action=keep#top');
      vi.mocked(fetchMe).mockImplementation(signedOut);

      renderHook(() => useSessionSync(), { wrapper });

      await waitFor(() => expect(replace).toHaveBeenCalledWith('/letter?code=r2Hm#top'));
    });

    it('로그인 화면으로 직접 돌아왔으면 표시만 지우고 이동하지 않는다.', async () => {
      history.replaceState(null, '', '/login');
      vi.mocked(fetchMe).mockImplementation(signedOut);

      renderHook(() => useSessionSync(), { wrapper });

      await waitFor(() => expect(takeLoginPending).toHaveBeenCalled());
      expect(replace).not.toHaveBeenCalled();
      expect(takeReturnTo).not.toHaveBeenCalled();
    });

    it('서버가 보낸 취소 값을 주소에서 지우고 보던 화면으로 돌아간다.', async () => {
      history.replaceState(null, '', '/?loginCanceled=true');

      renderHook(() => useSessionSync(), { wrapper });

      await waitFor(() => expect(replace).toHaveBeenCalledWith('/friends/invite?code=abc'));
      expect(takeLoginPending).toHaveBeenCalled();
      expect(location.search).toBe('');
      expect(fetchMe).not.toHaveBeenCalled();
    });

    it.each([
      ['서버에 연결하지 못한 경우', () => Promise.reject(new TypeError('Failed to fetch'))],
      ['토큰을 다시 발급하지 못한 경우', () => Promise.reject(unauthorized())],
    ])('%s 진행 중 표시를 유지한다.', async (_, fail) => {
      vi.mocked(fetchMe).mockImplementation(fail);

      renderHook(() => useSessionSync(), { wrapper });

      await waitFor(() => expect(client.getQueryState(['profile'])?.status).toBe('error'));
      expect(takeLoginPending).not.toHaveBeenCalled();
      expect(replace).not.toHaveBeenCalled();
    });
  });
});
