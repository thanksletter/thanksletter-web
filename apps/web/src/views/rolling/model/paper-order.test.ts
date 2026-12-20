import { describe, expect, it } from 'vitest';

import { type ListedPaper, MINE } from '@/entities/rolling-paper';

import { mergeOrder, movePaper, sortPapers } from './paper-order';

const paper = (key: string) => ({ key }) as ListedPaper;
const keys = (papers: ListedPaper[]) => papers.map((item) => item.key);

describe('sortPapers', () => {
  it('내 롤링 페이퍼는 항상 맨 앞에 둔다', () => {
    expect(keys(sortPapers([paper('a'), paper(MINE)], ['a', MINE]))[0]).toBe(MINE);
  });

  it('저장한 순서대로 정렬하고 새 페이퍼는 뒤에 붙인다', () => {
    const papers = [paper(MINE), paper('a'), paper('b'), paper('c')];
    expect(keys(sortPapers(papers, ['c', 'a']))).toEqual([MINE, 'c', 'a', 'b']);
  });
});

describe('movePaper', () => {
  const list = [MINE, 'a', 'b', 'c'];

  it('뒤쪽 카드 위로 옮기면 그 뒤에 놓는다', () => {
    expect(movePaper(list, 'a', 'c')).toEqual([MINE, 'b', 'c', 'a']);
  });

  it('앞쪽 카드 위로 옮기면 그 앞에 놓는다', () => {
    expect(movePaper(list, 'c', 'a')).toEqual([MINE, 'c', 'a', 'b']);
  });

  it('내 롤링 페이퍼는 옮기지 않고 그 자리로도 옮기지 않는다', () => {
    expect(movePaper(list, MINE, 'b')).toBe(list);
    expect(movePaper(list, 'b', MINE)).toBe(list);
  });
});

describe('mergeOrder', () => {
  it('한 탭에서 순서를 바꿔도 다른 탭의 순서는 유지한다', () => {
    expect(mergeOrder([MINE, 'a', 'x', 'b', 'y'], [MINE, 'b', 'a'])).toEqual([
      MINE,
      'b',
      'x',
      'a',
      'y',
    ]);
  });
});
