import { describe, expect, it } from 'vitest';

import { readStats } from './account-stats';

describe('readStats', () => {
  it('서버 통계 값으로 활동 개수를 만든다.', () => {
    const stats = readStats({
      receivedNoteCount: 4,
      sentNoteCount: 1,
      friendCount: 5,
      postItCount: 7,
      rollingPaperCount: 2,
    });

    expect(stats.map(({ label, count }) => [label, count])).toEqual([
      ['받은 편지', 4],
      ['보낸 편지', 1],
      ['친구', 5],
      ['내 롤링 페이퍼', 2],
    ]);
  });

  it('값을 불러오기 전에는 개수를 비워 둔다.', () => {
    const stats = readStats(undefined);

    expect(stats.every((stat) => stat.count === null)).toBe(true);
  });
});
