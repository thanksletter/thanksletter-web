import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { syncFriends } from '@/entities/friend';
import {
  clearUser,
  fetchMe,
  hasLoginPending,
  isSignedIn,
  takeLoginPending,
  takeReturnTo,
} from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { signIn } from './sign-in';
import { useSessionSync } from './use-session-sync';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show: vi.fn(), hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({ syncFriends: vi.fn() }));
vi.mock('@/entities/user', () => ({
  clearUser: vi.fn(),
  fetchMe: vi.fn(),
  hasLoginPending: vi.fn(),
  isSignedIn: vi.fn(),
  takeLoginPending: vi.fn(),
  takeReturnTo: vi.fn(),
}));
vi.mock('./sign-in', () => ({ signIn: vi.fn() }));

const PROFILE = {
  userSeq: 1,
  nickname: '지민',
  profileImageUrl: null,
  friendListPublic: true,
  invitationAutoFriend: true,
  termsAgreed: true,
};

describe('useSessionSync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isSignedIn).mockReturnValue(false);
    vi.mocked(hasLoginPending).mockReturnValue(true);
    vi.mocked(takeLoginPending).mockReturnValue(true);
    vi.mocked(takeReturnTo).mockReturnValue(null);
    vi.mocked(syncFriends).mockResolvedValue(undefined);
  });

  it('로그인을 마친 사용자가 약관에 동의하지 않았으면 로그인 상태를 지우고 약관 동의 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue({ ...PROFILE, termsAgreed: false });

    renderHook(() => useSessionSync());

    await waitFor(() => expect(replace).toHaveBeenCalledWith(routes.loginTerms));
    expect(clearUser).toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('로그인을 마친 사용자가 약관에 동의했으면 로그인 상태를 저장하고 첫 화면으로 이동한다.', async () => {
    vi.mocked(fetchMe).mockResolvedValue(PROFILE);

    renderHook(() => useSessionSync());

    await waitFor(() => expect(replace).toHaveBeenCalledWith(routes.home));
    expect(signIn).toHaveBeenCalledWith(PROFILE.nickname, false, PROFILE.userSeq);
  });
});
