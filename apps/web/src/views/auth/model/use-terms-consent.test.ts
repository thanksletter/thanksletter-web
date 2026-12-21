import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { syncFriends } from '@/entities/friend';
import { clearReturnTo, fetchMe, markLoginPending, peekReturnTo } from '@/entities/user';
import { useAgreeTerms } from '@/features/agree-terms';
import { befriendLinkOwner } from '@/features/befriend-paper-owner';
import { useCancelSignUp } from '@/features/cancel-sign-up';
import { applyMovedStatus, moveMemos, moveStatus, signIn } from '@/features/login';
import { GUEST_NOTE_REPLY_PARAM, routes } from '@/shared/config/routes';

import { useTermsConsent } from './use-terms-consent';

const replace = vi.fn();
const session = { same: true };
const show = vi.fn();
const agree = vi.fn();
const cancel = vi.fn();
const locationReplace = vi.fn();
let onAgreed: () => Promise<void> = () => Promise.resolve();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/entities/friend', () => ({ syncFriends: vi.fn() }));
vi.mock('@/entities/user', () => ({
  clearReturnTo: vi.fn(),
  fetchMe: vi.fn(),
  markLoginPending: vi.fn(),
  myProfileQuery: () => ({ queryKey: ['profile'] }),
  peekReturnTo: vi.fn(),
}));
vi.mock('@/features/login', () => ({
  moveMemos: vi.fn(),
  applyMovedStatus: vi.fn(),
  moveStatus: vi.fn(),
  signIn: vi.fn(),
}));
vi.mock('@/features/agree-terms', () => ({ useAgreeTerms: vi.fn() }));
vi.mock('@/shared/lib/session-user', () => ({ watchSession: () => () => session.same }));
vi.mock('@/features/befriend-paper-owner', () => ({ befriendLinkOwner: vi.fn() }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show }) }));
vi.mock('@/features/cancel-sign-up', () => ({ useCancelSignUp: vi.fn() }));

const client = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client }, children);

const GUEST_REPLY_RETURN = `${routes.guestNote}?token=abc&${GUEST_NOTE_REPLY_PARAM}=1`;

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

function mockPending(agreePending: boolean, cancelPending: boolean) {
  vi.mocked(useAgreeTerms).mockImplementation((next) => {
    onAgreed = next;
    return { agree, pending: agreePending };
  });
  vi.mocked(useCancelSignUp).mockReturnValue({ cancel, pending: cancelPending });
}

describe('useTermsConsent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(syncFriends).mockResolvedValue([]);
    vi.mocked(moveStatus).mockResolvedValue(null);
    vi.stubGlobal('location', { ...window.location, replace: locationReplace });
    vi.mocked(peekReturnTo).mockReturnValue(null);
    vi.mocked(befriendLinkOwner).mockResolvedValue({ kind: 'none' });
    session.same = true;
    mockPending(false, false);
  });

  it('동의를 저장하면 내 정보로 로그인 상태를 저장하고 가입 완료 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(signIn).toHaveBeenCalledWith(PROFILE.nickname, false, PROFILE.userSeq, PROFILE.uid);
    expect(syncFriends).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith(routes.welcome);
  });

  it('동의 후 받은 내 정보를 캐시에 저장한다.', async () => {
    client.clear();
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(client.getQueryData(['profile'])).toEqual(PROFILE);
  });

  it('동의 후 옮긴 상태 메시지를 내 정보 캐시에 반영한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(moveStatus).mockResolvedValue('브라우저 상태');
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    await waitFor(() => expect(applyMovedStatus).toHaveBeenCalledWith(client, '브라우저 상태'));
  });

  it('비회원 쪽지 답장하기로 로그인했으면 동의 후 답장 비밀번호 확인 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(GUEST_REPLY_RETURN);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(replace).toHaveBeenCalledWith(GUEST_REPLY_RETURN);
  });

  it('비회원 쪽지 답장하기로 로그인했으면 돌아올 주소를 삭제한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(GUEST_REPLY_RETURN);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(clearReturnTo).toHaveBeenCalled();
  });

  it('비회원 쪽지 화면에서 답장하기가 아닌 방법으로 로그인했으면 동의 후 가입 완료 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`${routes.guestNote}?token=abc`);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(replace).toHaveBeenCalledWith(routes.welcome);
  });

  it('돌아올 주소가 다른 사이트를 가리키면 동의 후 가입 완료 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`//evil.test${GUEST_REPLY_RETURN}`);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(replace).toHaveBeenCalledWith(routes.welcome);
  });

  it('다른 화면에서 로그인했으면 동의 후 가입 완료 화면으로 이동하고 돌아올 주소를 유지한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(routes.letterbox);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(replace).toHaveBeenCalledWith(routes.welcome);
    expect(clearReturnTo).not.toHaveBeenCalled();
  });

  it('동의를 저장한 뒤 내 정보 조회에 실패하면 로그인 확인을 표시하고 첫 화면을 새로 연다.', async () => {
    vi.mocked(fetchMe).mockRejectedValue(new Error('실패'));
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    await waitFor(() => expect(locationReplace).toHaveBeenCalledWith(routes.home));
    expect(markLoginPending).toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('처리 중인 요청이 없으면 동의하기를 누를 때 약관 동의를 요청한다.', () => {
    const { result } = renderHook(() => useTermsConsent(), { wrapper });

    result.current.agree();

    expect(agree).toHaveBeenCalled();
  });

  it('처리 중인 요청이 없으면 닫기를 누를 때 가입 취소를 요청한다.', () => {
    const { result } = renderHook(() => useTermsConsent(), { wrapper });

    result.current.decline();

    expect(cancel).toHaveBeenCalled();
  });

  it('약관 동의를 처리하는 동안 닫기를 누르면 가입 취소를 요청하지 않는다.', () => {
    mockPending(true, false);
    const { result } = renderHook(() => useTermsConsent(), { wrapper });

    result.current.decline();

    expect(cancel).not.toHaveBeenCalled();
  });

  it('가입 취소를 처리하는 동안 동의하기를 누르면 약관 동의를 요청하지 않는다.', () => {
    mockPending(false, true);
    const { result } = renderHook(() => useTermsConsent(), { wrapper });

    result.current.agree();

    expect(agree).not.toHaveBeenCalled();
  });

  it('새로고침해도 약관 화면을 유지하도록 방문 기록을 표시한다.', () => {
    history.replaceState(null, '');

    renderHook(() => useTermsConsent(), { wrapper });

    expect(history.state).toEqual({ fromSite: true });
  });

  it('동의한 뒤 서비스에 들어가면 브라우저에 남은 상태 메시지와 메모를 옮긴다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue({ ...PROFILE, statusMessage: null });
    vi.mocked(moveStatus).mockResolvedValue(null);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(moveStatus).toHaveBeenCalledWith({ ...PROFILE, statusMessage: null });
    await waitFor(() => expect(moveMemos).toHaveBeenCalledWith(PROFILE.userSeq));
  });

  it('롤링 페이퍼 링크로 가입하면 가입 완료 화면으로 가면서 링크 주인과 친구를 맺는다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`${routes.rolling}?link=tok123`);
    vi.mocked(befriendLinkOwner).mockResolvedValue({
      kind: 'added',
      message: '민서 님과 친구가 되었어요.',
    });
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(replace).toHaveBeenCalledWith(routes.welcome);
    await waitFor(() => expect(show).toHaveBeenCalledWith('민서 님과 친구가 되었어요.'));
    expect(befriendLinkOwner).toHaveBeenCalledWith(client, 'tok123');
  });

  it('처음 받은 친구 목록 동기화가 끝난 뒤에 링크 주인과 친구를 맺는다.', async () => {
    let finishSync: (friends: never[]) => void = () => undefined;
    vi.mocked(syncFriends).mockReturnValue(
      new Promise((resolve) => {
        finishSync = resolve;
      }),
    );
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`${routes.rolling}?link=tok123`);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());
    expect(befriendLinkOwner).not.toHaveBeenCalled();

    await act(() => {
      finishSync([]);
      return Promise.resolve();
    });

    await waitFor(() => expect(befriendLinkOwner).toHaveBeenCalledWith(client, 'tok123'));
  });

  it('새로 친구가 되지 않았으면 안내하지 않는다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`${routes.rolling}?link=tok123`);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    await waitFor(() => expect(befriendLinkOwner).toHaveBeenCalled());
    expect(show).not.toHaveBeenCalled();
  });

  it.each([
    ['링크가 없는 롤링 페이퍼 주소', `${routes.rolling}?of=paper00001`],
    ['다른 사이트 주소', `//evil.test${routes.rolling}?link=tok123`],
    ['돌아올 주소 없음', null],
  ])('%s면 친구를 맺지 않는다.', async (_, back) => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(back);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());

    expect(befriendLinkOwner).not.toHaveBeenCalled();
  });

  it('첫 동기화 중 다른 회원으로 바뀌면 친구를 맺지 않는다.', async () => {
    let finishSync: (friends: never[]) => void = () => undefined;
    vi.mocked(syncFriends).mockReturnValue(
      new Promise((resolve) => {
        finishSync = resolve;
      }),
    );
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    vi.mocked(peekReturnTo).mockReturnValue(`${routes.rolling}?link=tok123`);
    renderHook(() => useTermsConsent(), { wrapper });

    await act(() => onAgreed());
    session.same = false;
    await act(() => {
      finishSync([]);
      return Promise.resolve();
    });

    expect(befriendLinkOwner).not.toHaveBeenCalled();
  });
});
