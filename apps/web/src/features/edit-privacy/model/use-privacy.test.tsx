import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { updateFriendListVisibility } from '@/entities/user';

import { usePrivacy } from './use-privacy';

const mocks = vi.hoisted(() => ({ friendListPublic: false }));

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show: vi.fn(), hide: vi.fn() }) }));
vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({
    queryKey: ['users', 'me', 'profile'],
    queryFn: () =>
      Promise.resolve({ friendListPublic: mocks.friendListPublic, invitationAutoFriend: false }),
  }),
  updateFriendListVisibility: vi.fn(),
  updateInvitationAutoFriend: vi.fn(),
}));

function setup(client = new QueryClient()) {
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
  return { client, ...renderHook(() => usePrivacy(), { wrapper }) };
}

describe('usePrivacy', () => {
  beforeEach(() => {
    mocks.friendListPublic = false;
    vi.mocked(updateFriendListVisibility).mockReset();
  });

  it('저장하는 동안 프로필을 다시 조회해도 저장에 성공한 값을 표시한다', async () => {
    let finish: () => void = () => undefined;
    vi.mocked(updateFriendListVisibility).mockReturnValue(
      new Promise((resolve) => (finish = resolve)),
    );
    const { result, client } = setup();
    await waitFor(() => expect(result.current.ready).toBe(true));

    act(() => void result.current.toggle('friendList', true));
    await waitFor(() => expect(updateFriendListVisibility).toHaveBeenCalled());
    await act(() => client.refetchQueries({ queryKey: ['users', 'me', 'profile'] }));
    expect(client.getQueryData(['users', 'me', 'profile'])).toMatchObject({
      friendListPublic: false,
    });
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(result.current.isEnabled('friendList')).toBe(true);
    await act(() => {
      finish();
      return new Promise((resolve) => setTimeout(resolve));
    });

    await waitFor(() => expect(result.current.isEnabled('friendList')).toBe(true));
  });

  it('저장하는 동안 화면에 다시 들어와도 같은 설정을 중복 저장하지 않는다', async () => {
    let fail: (error: Error) => void = () => undefined;
    vi.mocked(updateFriendListVisibility).mockReturnValue(
      new Promise((_, reject) => (fail = reject)),
    );
    const first = setup();
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    act(() => void first.result.current.toggle('friendList', true));
    await waitFor(() => expect(updateFriendListVisibility).toHaveBeenCalledTimes(1));
    first.unmount();

    const second = setup(first.client);
    act(() => void second.result.current.toggle('friendList', false));
    await act(() => {
      fail(new Error('실패'));
      return new Promise((resolve) => setTimeout(resolve));
    });

    expect(updateFriendListVisibility).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(second.result.current.isEnabled('friendList')).toBe(false));
  });

  it('다른 계정으로 바꾸면 이전 계정의 저장이 끝나지 않아도 설정을 저장한다', async () => {
    vi.mocked(updateFriendListVisibility).mockReturnValue(new Promise(() => undefined));
    const first = setup();
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    act(() => void first.result.current.toggle('friendList', true));
    await waitFor(() => expect(updateFriendListVisibility).toHaveBeenCalledTimes(1));

    const second = setup();
    await waitFor(() => expect(second.result.current.ready).toBe(true));
    act(() => void second.result.current.toggle('friendList', true));

    await waitFor(() => expect(updateFriendListVisibility).toHaveBeenCalledTimes(2));
  });

  it('저장하는 동안 프로필을 다시 조회한 뒤 저장에 실패하면 이전 값을 표시한다', async () => {
    mocks.friendListPublic = true;
    let fail: (error: Error) => void = () => undefined;
    vi.mocked(updateFriendListVisibility).mockReturnValue(
      new Promise((_, reject) => (fail = reject)),
    );
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(
      () => {
        const privacy = usePrivacy();
        return { privacy, shown: privacy.isEnabled('friendList') };
      },
      { wrapper },
    );
    await waitFor(() => expect(result.current.privacy.ready).toBe(true));
    act(() => void result.current.privacy.toggle('friendList', false));
    await waitFor(() => expect(result.current.shown).toBe(false));
    await act(() => client.refetchQueries({ queryKey: ['users', 'me', 'profile'] }));
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(result.current.shown).toBe(false);

    await act(() => {
      fail(new Error('실패'));
      return new Promise((resolve) => setTimeout(resolve));
    });

    await waitFor(() => expect(result.current.shown).toBe(true));
  });
});
