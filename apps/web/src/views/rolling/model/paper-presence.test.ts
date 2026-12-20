import { describe, expect, it, vi } from 'vitest';

import { paperPresence } from './paper-presence';
import { applyCursorMessage, cursorsByMember, NO_TAB_CURSORS } from './remote-cursors';

vi.mock('./people', () => ({
  personOf: (id: string, userName: string) => ({
    id,
    name: id === 'mine' ? userName : `친구${id}`,
    tone: 1,
  }),
}));

const GROUP = { id: 'rp1', name: '개발팀', owner: 'mine', members: ['mine', '7'] };
const ME = { userSeq: 1, name: '민준', style: { shape: 'star' as const, tone: 3 } };
const SERVER_MEMBERS = [
  { userSeq: 1, nickname: '민준', owner: true },
  { userSeq: 7, nickname: '서연', owner: false },
  { userSeq: 9, nickname: '하늘', owner: false },
];

const viewing = (userSeq: number, name: string, tone = 7) =>
  cursorsByMember(
    applyCursorMessage(NO_TAB_CURSORS, { userSeq, payload: { type: 'hello', name, tone } }, 0),
  );

describe('paperPresence', () => {
  it('서버 멤버 목록에 보는 중인 멤버와 고른 색을 표시하고 보는 중인 멤버를 앞에 둔다', () => {
    const presence = paperPresence({
      group: GROUP,
      serverMembers: SERVER_MEMBERS,
      me: ME,
      cursors: viewing(9, '하늘'),
      live: true,
    });

    expect(presence.members.map((member) => [member.name, member.viewing, member.tone])).toEqual([
      ['민준', true, 3],
      ['하늘', true, 7],
      ['서연', false, 2],
    ]);
    expect(presence.viewing).toBe(2);
    expect(presence.members[0]).toMatchObject({ me: true, owner: true });
  });

  it('서버 멤버 목록이 없으면 그룹 멤버로 표시한다', () => {
    const presence = paperPresence({
      group: GROUP,
      serverMembers: undefined,
      me: ME,
      cursors: viewing(7, '서연'),
      live: true,
    });

    expect(presence.members.map((member) => [member.name, member.viewing])).toEqual([
      ['민준', true],
      ['친구7', true],
    ]);
  });

  it('목록에 없는 멤버가 접속하면 보는 중으로 추가한다', () => {
    const presence = paperPresence({
      group: GROUP,
      serverMembers: SERVER_MEMBERS,
      me: ME,
      cursors: viewing(11, '도윤'),
      live: true,
    });

    expect(presence.members.map((member) => member.name)).toContain('도윤');
    expect(presence.viewing).toBe(2);
  });

  it('연결하지 않았으면 나만 보는 중으로 표시한다', () => {
    const presence = paperPresence({
      group: GROUP,
      serverMembers: SERVER_MEMBERS,
      me: ME,
      cursors: viewing(7, '서연'),
      live: false,
    });

    expect(presence.viewing).toBe(1);
  });

  it('개인 롤링 페이퍼는 나와 보는 중인 사람을 표시한다', () => {
    const presence = paperPresence({
      group: null,
      serverMembers: undefined,
      me: ME,
      cursors: viewing(9, '하늘'),
      live: true,
    });

    expect(presence.members.map((member) => [member.name, member.me, member.viewing])).toEqual([
      ['민준', true, true],
      ['하늘', false, true],
    ]);
    expect(presence.viewing).toBe(2);
  });
});
