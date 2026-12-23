import { describe, expect, it } from 'vitest';

import type { StoredPaper } from '@/entities/rolling-paper';

import { paperAccess } from './paper-access';

const TOKEN = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

const paperOf = (change: Partial<StoredPaper>) =>
  ({
    key: 'link:token',
    paperId: 'paper00001',
    kind: 'shared',
    name: '준우 님의 롤링 페이퍼',
    owner: false,
    shareToken: null,
    linkToken: TOKEN,
    ...change,
  }) as StoredPaper;

describe('paperAccess', () => {
  it('다른 사람의 개인 롤링 페이퍼는 받은 링크로 공유한다', () => {
    expect(paperAccess(paperOf({})).shareToken).toBe(TOKEN);
  });

  it('공유 링크가 따로 있으면 받은 링크보다 먼저 사용한다', () => {
    expect(paperAccess(paperOf({ shareToken: 'share-token' })).shareToken).toBe('share-token');
  });

  it('링크 없이 들어온 롤링 페이퍼는 공유할 링크가 없다', () => {
    expect(paperAccess(paperOf({ linkToken: null })).shareToken).toBeNull();
  });
});
