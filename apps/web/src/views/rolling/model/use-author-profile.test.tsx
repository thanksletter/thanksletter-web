import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, saveFriends } from '@/entities/friend';
import type { RollingNote } from '@/entities/rolling-paper';
import { myProfileQuery, saveUser } from '@/entities/user';
import { requestMember } from '@/features/send-friend-request';

import { useAuthorProfile } from './use-author-profile';

const writeTo = vi.hoisted(() => vi.fn());

vi.mock('@/features/send-friend-request', () => ({ requestMember: vi.fn() }));
vi.mock('@/features/start-writing', () => ({ useWriteTo: () => writeTo }));
vi.mock('@/shared/api/api-client', () => ({
  http: { get: () => ({ json: () => new Promise(() => undefined) }) },
}));

const noteOf = (change: Partial<RollingNote>) =>
  ({ id: 'note', author: '가람', authorUserSeq: 7, mine: false, ...change }) as RollingNote;

function setup(note: RollingNote, client = new QueryClient()) {
  const dialogs = { openDialog: vi.fn(), closeDialog: vi.fn() };
  const notify = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const deps = { dialogs, notify } as unknown as Parameters<typeof useAuthorProfile>[0];
  const { result } = renderHook(() => useAuthorProfile(deps), { wrapper });
  act(() => result.current.openProfile(note));
  return {
    act: () => act(() => result.current.profileAction()),
    dialogs,
    notify,
    view: () => result.current.profile,
  };
}

describe('useAuthorProfile', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    saveFriends({
      ...readFriends(),
      friends: [{ id: '3', uid: '3', name: '나래', tone: 2, sub: '' }],
      sent: [],
    });
  });

  it('작성자의 회원 번호로 친구 요청을 보내고 결과를 안내한다', async () => {
    vi.mocked(requestMember).mockResolvedValueOnce('요청했어요');
    const profile = setup(noteOf({}));

    profile.act();

    await vi.waitFor(() => expect(profile.notify).toHaveBeenCalledWith('요청했어요'));
    expect(vi.mocked(requestMember).mock.calls[0]?.[0]).toMatchObject({ uid: '7', name: '가람' });
    expect(profile.dialogs.closeDialog).toHaveBeenCalledWith('profile');
  });

  it('친구 요청에 실패하면 오류를 안내한다', async () => {
    vi.mocked(requestMember).mockRejectedValueOnce(new Error('실패'));
    const profile = setup(noteOf({}));

    profile.act();

    await vi.waitFor(() => expect(profile.notify).toHaveBeenCalledTimes(1));
  });

  it('친구인 작성자에게는 편지 쓰기로 이동한다', () => {
    setup(noteOf({ author: '나래', authorUserSeq: 3 })).act();

    expect(writeTo).toHaveBeenCalledWith({ name: '나래', uid: '3', tone: 2 });
    expect(requestMember).not.toHaveBeenCalled();
  });

  it('익명 작성자에게는 아무 동작도 하지 않는다', () => {
    setup(noteOf({ author: '익명', authorUserSeq: null })).act();

    expect(writeTo).not.toHaveBeenCalled();
    expect(requestMember).not.toHaveBeenCalled();
  });

  it('내 포스트잇 프로필을 연 뒤 내 상태 메시지가 도착하면 표시한다', async () => {
    saveUser('가람', 1);
    const client = new QueryClient();
    const profile = setup(noteOf({ mine: true }), client);
    expect(profile.view()?.status).toBe('내 포스트잇이에요');

    act(() => {
      client.setQueryData(myProfileQuery().queryKey, {
        userSeq: 1,
        statusMessage: '서버 상태',
      } as never);
    });

    await vi.waitFor(() => expect(profile.view()?.status).toBe('서버 상태'));
  });
});
