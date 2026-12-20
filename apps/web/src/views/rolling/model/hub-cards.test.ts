import { describe, expect, it } from 'vitest';

import { type HubCardData, hubTabs } from './hub-cards';

const card = (key: string, made: boolean, fresh = 0) =>
  ({ entry: { key }, made, fresh }) as HubCardData;

describe('hubTabs', () => {
  it('내가 만든 롤링 페이퍼와 참여한 롤링 페이퍼를 탭으로 나누고 순서를 유지한다', () => {
    const tabs = hubTabs([card('mine', true), card('a', false), card('b', true), card('c', false)]);

    expect(tabs.map((tab) => [tab.title, tab.cards.map((item) => item.entry.key)])).toEqual([
      ['내가 만든', ['mine', 'b']],
      ['참여한', ['a', 'c']],
    ]);
  });

  it('탭마다 새 포스트잇 수를 합친다', () => {
    const tabs = hubTabs([card('mine', true, 2), card('a', false, 3), card('c', false, 1)]);

    expect(tabs.map((tab) => tab.fresh)).toEqual([2, 4]);
  });

  it('롤링 페이퍼가 없어도 두 탭을 모두 보여 준다', () => {
    expect(hubTabs([]).map((tab) => [tab.key, tab.cards.length])).toEqual([
      ['made', 0],
      ['joined', 0],
    ]);
  });
});
