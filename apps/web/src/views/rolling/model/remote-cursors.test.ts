import { describe, expect, it } from 'vitest';

import {
  applyCursorMessage,
  asksHello,
  CURSOR_STALE_MS,
  cursorsByMember,
  NO_TAB_CURSORS,
  pruneCursors,
  visibleCursors,
} from './remote-cursors';

const NOW = 1_000;
const from = (userSeq: number, payload: unknown) => ({ userSeq, payload });
const SEOYEON = { name: '서연', shape: 'heart', tone: 7 };

describe('applyCursorMessage', () => {
  it('커서 위치와 모양, 색을 보낸 멤버별로 저장한다', () => {
    const cursors = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 10, y: 20, ...SEOYEON }),
      NOW,
    );

    expect(cursors.get('3')).toEqual({
      userSeq: 3,
      ...SEOYEON,
      x: 10,
      y: 20,
      seenAt: NOW,
      movedAt: NOW,
    });
  });

  it('모양이나 색이 없거나 잘못되면 화살표와 멤버 기본 색을 사용한다', () => {
    const cursors = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 0, y: 0, name: '서연', shape: 'rocket', tone: 99 }),
      NOW,
    );

    expect(cursors.get('3')).toMatchObject({ shape: 'arrow', tone: 4 });
  });

  it('긴 이름은 20자까지만 사용한다', () => {
    const cursors = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 0, y: 0, name: '가'.repeat(30) }),
      NOW,
    );

    expect(cursors.get('3')?.name).toHaveLength(20);
  });

  it('접속 알림은 위치 없이 보는 중인 멤버로 저장한다', () => {
    const cursors = applyCursorMessage(NO_TAB_CURSORS, from(3, { type: 'hello', ...SEOYEON }), NOW);

    expect(cursors.get('3')).toMatchObject({ x: null, y: null });
    expect(visibleCursors(cursorsByMember(cursors))).toHaveLength(0);
  });

  it('접속 알림을 다시 받아도 마지막 위치는 유지한다', () => {
    const moved = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 5, y: 6, ...SEOYEON }),
      NOW,
    );

    const cursors = applyCursorMessage(moved, from(3, { type: 'hello', ...SEOYEON }), NOW + 1);

    expect(cursors.get('3')).toMatchObject({ x: 5, y: 6, seenAt: NOW + 1 });
  });

  it('접속 알림에 위치가 있으면 그 위치로, 위치 없음이면 커서를 숨긴다', () => {
    const moved = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 5, y: 6, ...SEOYEON }),
      NOW,
    );

    const shifted = applyCursorMessage(
      moved,
      from(3, { type: 'hello', x: 8, y: 9, ...SEOYEON }),
      NOW + 1,
    );
    const hidden = applyCursorMessage(
      shifted,
      from(3, { type: 'hello', x: null, y: null, ...SEOYEON }),
      NOW + 2,
    );

    expect(shifted.get('3')).toMatchObject({ x: 8, y: 9 });
    expect(hidden.get('3')).toMatchObject({ x: null, y: null, seenAt: NOW + 2 });
    expect(visibleCursors(cursorsByMember(hidden))).toEqual([]);
  });

  it('도화지를 벗어나면 커서만 숨기고 보는 중으로 남긴다', () => {
    const moved = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 0, y: 0, ...SEOYEON }),
      NOW,
    );

    const cursors = applyCursorMessage(moved, from(3, { type: 'leave' }), NOW);

    expect(cursors.get('3')).toMatchObject({ x: null, y: null });
    expect(visibleCursors(cursorsByMember(cursors))).toHaveLength(0);
  });

  it('화면을 닫았다고 알린 멤버를 지운다', () => {
    const moved = applyCursorMessage(
      NO_TAB_CURSORS,
      from(3, { type: 'cursor', x: 0, y: 0, ...SEOYEON }),
      NOW,
    );

    expect(applyCursorMessage(moved, from(3, { type: 'bye' }), NOW).size).toBe(0);
  });

  it('없는 멤버를 지우거나 형식이 다르면 그대로 둔다', () => {
    expect(applyCursorMessage(NO_TAB_CURSORS, from(3, { type: 'leave' }), NOW)).toBe(
      NO_TAB_CURSORS,
    );
    expect(applyCursorMessage(NO_TAB_CURSORS, from(3, { type: 'bye' }), NOW)).toBe(NO_TAB_CURSORS);
    expect(applyCursorMessage(NO_TAB_CURSORS, from(3, { type: 'note' }), NOW)).toBe(NO_TAB_CURSORS);
    expect(applyCursorMessage(NO_TAB_CURSORS, from(3, 'cursor'), NOW)).toBe(NO_TAB_CURSORS);
    expect(applyCursorMessage(NO_TAB_CURSORS, from(3, { type: 'hello' }), NOW)).toBe(
      NO_TAB_CURSORS,
    );
    expect(
      applyCursorMessage(
        NO_TAB_CURSORS,
        from(3, { type: 'cursor', x: 'a', y: 0, name: '서연' }),
        NOW,
      ),
    ).toBe(NO_TAB_CURSORS);
  });
});

describe('cursorsByMember', () => {
  const at = (tab: string, x: number) => from(3, { type: 'cursor', x, y: 0, tab, ...SEOYEON });
  const both = applyCursorMessage(
    applyCursorMessage(NO_TAB_CURSORS, at('a', 1), NOW),
    at('b', 2),
    NOW + 1,
  );

  it('여러 탭을 연 멤버는 마지막으로 움직인 커서 하나만 표시한다', () => {
    const greeted = applyCursorMessage(
      both,
      from(3, { type: 'hello', x: 1, y: 0, tab: 'a', ...SEOYEON }),
      NOW + 2,
    );

    expect(both.size).toBe(2);
    expect(cursorsByMember(greeted).size).toBe(1);
    expect(cursorsByMember(greeted).get(3)?.x).toBe(2);
  });

  it('한 탭을 닫아도 다른 탭의 커서는 남긴다', () => {
    const closed = applyCursorMessage(both, from(3, { type: 'bye', tab: 'b' }), NOW + 2);

    expect(cursorsByMember(closed).get(3)?.x).toBe(1);
  });

  it('한 탭에서 도화지를 벗어나면 커서가 있는 다른 탭을 표시한다', () => {
    const left = applyCursorMessage(both, from(3, { type: 'leave', tab: 'b' }), NOW + 2);

    expect(cursorsByMember(left).get(3)?.x).toBe(1);
  });
});

describe('pruneCursors', () => {
  const cursors = applyCursorMessage(
    NO_TAB_CURSORS,
    from(3, { type: 'cursor', x: 0, y: 0, name: '서연' }),
    NOW,
  );

  it('오래 소식이 없는 멤버를 지운다', () => {
    expect(pruneCursors(cursors, NOW + CURSOR_STALE_MS).size).toBe(0);
  });

  it('지울 멤버가 없으면 같은 목록을 응답한다', () => {
    expect(pruneCursors(cursors, NOW + 1)).toBe(cursors);
  });
});

describe('asksHello', () => {
  it('새로 접속한 멤버의 접속 알림만 응답을 요청한 것으로 본다', () => {
    expect(asksHello(from(3, { type: 'hello', ask: true, ...SEOYEON }))).toBe(true);
    expect(asksHello(from(3, { type: 'hello', ask: false, ...SEOYEON }))).toBe(false);
    expect(asksHello(from(3, { type: 'hello', ...SEOYEON }))).toBe(false);
    expect(asksHello(from(3, { type: 'cursor', x: 1, y: 2, ask: true, ...SEOYEON }))).toBe(false);
  });
});
