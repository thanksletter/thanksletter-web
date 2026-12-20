import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveFriends, sendFriendRequest } from '@/entities/friend';

import type { PresenceMember } from '../../model/paper-presence';
import { RollingContext } from '../../model/rolling-context';
import { useMemberFriends } from '../../model/use-member-friends';
import type { Rolling } from '../../model/use-rolling';
import { MembersPicker } from './members-picker';

vi.mock('@/entities/friend', async (original) => ({
  ...(await original<object>()),
  sendFriendRequest: vi.fn(),
}));

const notify = vi.fn();

const person = (id: number, viewing: boolean, fields: Partial<PresenceMember> = {}) => ({
  id: String(id),
  name: `${id}번`,
  owner: false,
  me: false,
  viewing,
  tone: 1,
  ...fields,
});

const ME = person(1, true, { me: true, owner: true });

function Picker({ members }: { members: PresenceMember[] }) {
  const memberFriends = useMemberFriends(notify);
  const rolling = {
    menus: { membersMenu: true, setMembersMenu: vi.fn(), bindMembers: vi.fn() },
    members: { group: { owner: 'mine' }, openManage: vi.fn() },
    share: { copy: vi.fn() },
    paperCursors: { live: true },
    presence: { members, viewing: members.filter((member) => member.viewing).length },
    memberFriends,
  } as unknown as Rolling;
  return (
    <RollingContext value={rolling}>
      <MembersPicker />
    </RollingContext>
  );
}

const show = (members: PresenceMember[]) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Picker members={members} />
    </QueryClientProvider>,
  );

const trigger = () => screen.getByRole('button', { name: /^멤버 \d+명/ });

describe('MembersPicker', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    saveFriends({ friends: [], sent: [], invite: '', requests: [] });
  });

  it('접속한 멤버만 위에 표시한다', () => {
    show([ME, person(2, true), person(3, false)]);

    expect(within(trigger()).getAllByTitle(/번$/)).toHaveLength(2);
    expect(within(trigger()).queryByText(/^외/)).toBeNull();
  });

  it('4명까지는 모두 표시하고 5명부터 나머지 인원을 표시한다', () => {
    const viewers = [ME, person(2, true), person(3, true), person(4, true)];
    const { unmount } = show(viewers);
    expect(within(trigger()).getAllByTitle(/번$/)).toHaveLength(4);
    expect(within(trigger()).queryByText(/^외/)).toBeNull();
    unmount();

    show([...viewers, person(5, true), person(6, false)]);
    expect(within(trigger()).getAllByTitle(/번$/)).toHaveLength(4);
    expect(within(trigger()).getByText('외 1명')).toBeTruthy();
  });

  it('나와 친구를 제외한 멤버에게만 친구 추가 버튼을 표시한다', () => {
    saveFriends({
      friends: [{ id: '2', uid: '2', name: '2번', tone: 1, sub: '' }],
      sent: [],
      invite: '',
      requests: [],
    });
    show([ME, person(2, true), person(3, false)]);

    expect(screen.getAllByRole('menuitem', { name: /친구 추가$/ })).toHaveLength(1);
    expect(screen.getByRole('menuitem', { name: '3번 친구 추가' })).toBeTruthy();
  });

  it('친구 요청에 성공하면 요청함으로 변경한다', async () => {
    vi.mocked(sendFriendRequest).mockResolvedValue('REQUESTED');
    show([ME, person(3, false)]);

    act(() => screen.getByRole('menuitem', { name: '3번 친구 추가' }).click());

    const button = await screen.findByRole('menuitem', { name: '3번 친구 요청함' });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(sendFriendRequest).toHaveBeenCalledWith('3');
  });

  it('친구 요청에 실패하면 오류를 알리고 다시 요청할 수 있다', async () => {
    vi.mocked(sendFriendRequest).mockRejectedValue(new Error('실패'));
    show([ME, person(3, false)]);

    act(() => screen.getByRole('menuitem', { name: '3번 친구 추가' }).click());

    await waitFor(() => expect(notify).toHaveBeenCalledOnce());
    const button = screen.getByRole('menuitem', { name: '3번 친구 추가' });
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });
});
