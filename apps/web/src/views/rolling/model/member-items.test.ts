import { describe, expect, it, vi } from 'vitest';

import { memberItems } from './member-items';
import type { Members } from './use-members';

vi.mock('./people', () => ({
  personOf: (id: string, userName: string) =>
    id === 'mine' ? { id, name: userName, tone: 4 } : { id, name: '알 수 없음', tone: 8 },
  statusOf: (id: string) => `상태${id}`,
  displayName: (person: { id: string; name: string }) =>
    person.id === 'mine' ? `${person.name} (나)` : person.name,
}));

function members(manage: boolean) {
  return {
    manage,
    roster: [
      { id: 'mine', name: '서버 닉네임', owner: true },
      { id: '11', name: '가람', owner: false },
    ],
    invitable: [{ id: '12' }, { id: '13' }],
    pending: ['13'],
    busy: (id: string) => id === '12',
    kick: vi.fn(),
    invite: vi.fn(),
    cancelInvite: vi.fn(),
  } as unknown as Members;
}

describe('memberItems', () => {
  it('서버 멤버 목록의 닉네임으로 멤버를 보여 주고 나는 내 이름으로 보여 준다', () => {
    const items = memberItems(members(true), '민준');

    expect(items.members.map((item) => [item.key, item.name, item.maker])).toEqual([
      ['mine', '민준 (나)', true],
      ['11', '가람', false],
    ]);
  });

  it('만든 사람은 나를 뺀 멤버만 내보낼 수 있다', () => {
    const source = members(true);
    const items = memberItems(source, '민준');

    expect(items.members[0].onAction).toBeNull();
    items.members[1].onAction?.();
    expect(source.kick).toHaveBeenCalledWith('11');
  });

  it('만든 사람이 아니면 내보내기 동작이 없다', () => {
    const items = memberItems(members(false), '민준');

    expect(items.members.every((item) => item.onAction === null)).toBe(true);
  });

  it('초대 대기 중인 친구는 초대 취소를, 나머지는 초대를 보여 준다', () => {
    const source = members(true);
    const items = memberItems(source, '민준');

    expect(items.invitable.map((item) => [item.key, item.actionLabel, item.busy])).toEqual([
      ['12', '초대', true],
      ['13', '초대 취소', false],
    ]);
    items.invitable[0].onAction?.();
    items.invitable[1].onAction?.();
    expect(source.invite).toHaveBeenCalledWith('12');
    expect(source.cancelInvite).toHaveBeenCalledWith('13');
  });
});
