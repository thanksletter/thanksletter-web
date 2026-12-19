import { describe, expect, it } from 'vitest';

import { applyCursorMessage, CURSOR_STALE_MS, NO_CURSORS, pruneCursors } from './remote-cursors';

const NOW = 1_000;
const cursorFrom = (userSeq: number, payload: unknown) => ({ userSeq, payload });

describe('applyCursorMessage', () => {
  it('커서 위치를 보낸 멤버별로 저장한다', () => {
    const cursors = applyCursorMessage(
      NO_CURSORS,
      cursorFrom(3, { type: 'cursor', x: 10, y: 20, name: '서연' }),
      NOW,
    );

    expect(cursors.get(3)).toEqual({ userSeq: 3, name: '서연', x: 10, y: 20, seenAt: NOW });
  });

  it('긴 이름은 20자까지만 사용한다', () => {
    const cursors = applyCursorMessage(
      NO_CURSORS,
      cursorFrom(3, { type: 'cursor', x: 0, y: 0, name: '가'.repeat(30) }),
      NOW,
    );

    expect(cursors.get(3)?.name).toHaveLength(20);
  });

  it('떠났다고 알린 멤버의 커서를 지운다', () => {
    const cursors = applyCursorMessage(
      NO_CURSORS,
      cursorFrom(3, { type: 'cursor', x: 0, y: 0, name: '서연' }),
      NOW,
    );

    expect(applyCursorMessage(cursors, cursorFrom(3, { type: 'leave' }), NOW).size).toBe(0);
  });

  it('없는 커서를 지우거나 형식이 다르면 그대로 둔다', () => {
    expect(applyCursorMessage(NO_CURSORS, cursorFrom(3, { type: 'leave' }), NOW)).toBe(NO_CURSORS);
    expect(applyCursorMessage(NO_CURSORS, cursorFrom(3, { type: 'note' }), NOW)).toBe(NO_CURSORS);
    expect(applyCursorMessage(NO_CURSORS, cursorFrom(3, 'cursor'), NOW)).toBe(NO_CURSORS);
    expect(
      applyCursorMessage(
        NO_CURSORS,
        cursorFrom(3, { type: 'cursor', x: 'a', y: 0, name: '서연' }),
        NOW,
      ),
    ).toBe(NO_CURSORS);
  });
});

describe('pruneCursors', () => {
  const cursors = applyCursorMessage(
    NO_CURSORS,
    cursorFrom(3, { type: 'cursor', x: 0, y: 0, name: '서연' }),
    NOW,
  );

  it('오래 움직이지 않은 커서를 지운다', () => {
    expect(pruneCursors(cursors, NOW + CURSOR_STALE_MS).size).toBe(0);
  });

  it('지울 커서가 없으면 같은 목록을 응답한다', () => {
    expect(pruneCursors(cursors, NOW + 1)).toBe(cursors);
  });
});
