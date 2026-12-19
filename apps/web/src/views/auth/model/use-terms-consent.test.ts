import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { syncFriends } from '@/entities/friend';
import { fetchMe, markLoginPending } from '@/entities/user';
import { useAgreeTerms } from '@/features/agree-terms';
import { useCancelSignUp } from '@/features/cancel-sign-up';
import { signIn } from '@/features/login';
import { routes } from '@/shared/config/routes';

import { useTermsConsent } from './use-terms-consent';

const replace = vi.fn();
const agree = vi.fn();
const cancel = vi.fn();
const locationReplace = vi.fn();
let onAgreed: () => Promise<void> = () => Promise.resolve();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/entities/friend', () => ({ syncFriends: vi.fn() }));
vi.mock('@/entities/user', () => ({ fetchMe: vi.fn(), markLoginPending: vi.fn() }));
vi.mock('@/features/login', () => ({ signIn: vi.fn() }));
vi.mock('@/features/agree-terms', () => ({ useAgreeTerms: vi.fn() }));
vi.mock('@/features/cancel-sign-up', () => ({ useCancelSignUp: vi.fn() }));

const PROFILE = {
  userSeq: 1,
  nickname: '지민',
  profileImageUrl: null,
  friendListPublic: true,
  invitationAutoFriend: true,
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
    vi.mocked(syncFriends).mockResolvedValue(undefined);
    vi.stubGlobal('location', { ...window.location, replace: locationReplace });
    mockPending(false, false);
  });

  it('동의를 저장하면 내 정보로 로그인 상태를 저장하고 가입 완료 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);
    renderHook(() => useTermsConsent());

    await act(() => onAgreed());

    expect(signIn).toHaveBeenCalledWith(PROFILE.nickname, false, PROFILE.userSeq);
    expect(syncFriends).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith(routes.welcome);
  });

  it('동의를 저장한 뒤 내 정보 조회에 실패하면 로그인 확인을 표시하고 첫 화면을 새로 연다.', async () => {
    vi.mocked(fetchMe).mockRejectedValue(new Error('실패'));
    renderHook(() => useTermsConsent());

    await act(() => onAgreed());

    await waitFor(() => expect(locationReplace).toHaveBeenCalledWith(routes.home));
    expect(markLoginPending).toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('처리 중인 요청이 없으면 동의하기를 누를 때 약관 동의를 요청한다.', () => {
    const { result } = renderHook(() => useTermsConsent());

    result.current.agree();

    expect(agree).toHaveBeenCalled();
  });

  it('처리 중인 요청이 없으면 닫기를 누를 때 가입 취소를 요청한다.', () => {
    const { result } = renderHook(() => useTermsConsent());

    result.current.decline();

    expect(cancel).toHaveBeenCalled();
  });

  it('약관 동의를 처리하는 동안 닫기를 누르면 가입 취소를 요청하지 않는다.', () => {
    mockPending(true, false);
    const { result } = renderHook(() => useTermsConsent());

    result.current.decline();

    expect(cancel).not.toHaveBeenCalled();
  });

  it('가입 취소를 처리하는 동안 동의하기를 누르면 약관 동의를 요청하지 않는다.', () => {
    mockPending(false, true);
    const { result } = renderHook(() => useTermsConsent());

    result.current.agree();

    expect(agree).not.toHaveBeenCalled();
  });
});
