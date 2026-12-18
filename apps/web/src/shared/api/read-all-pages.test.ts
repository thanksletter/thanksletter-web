import { describe, expect, it, vi } from 'vitest';

import { pageParams, readAllPages } from './read-all-pages';

type Item = { seq: number };

const pages = (...seqs: number[][]) => seqs.map((page) => page.map((seq) => ({ seq })));

describe('readAllPages', () => {
  it('한 페이지가 limit보다 적으면 한 번만 조회한다', async () => {
    const readPage = vi.fn(() => Promise.resolve(pages([3, 2])[0]));

    await expect(readAllPages<Item>(readPage, (item) => item.seq, 3)).resolves.toEqual([
      { seq: 3 },
      { seq: 2 },
    ]);
    expect(readPage).toHaveBeenCalledTimes(1);
    expect(readPage).toHaveBeenCalledWith(undefined);
  });

  it('페이지가 가득 차면 마지막 항목의 seq로 다음 페이지를 조회한다', async () => {
    const [first, second] = pages([5, 4], [3]);
    const readPage = vi.fn((index: number | undefined) =>
      Promise.resolve(index === undefined ? first : second),
    );

    await expect(readAllPages<Item>(readPage, (item) => item.seq, 2)).resolves.toEqual([
      { seq: 5 },
      { seq: 4 },
      { seq: 3 },
    ]);
    expect(readPage).toHaveBeenNthCalledWith(2, 4);
  });

  it('가득 찬 다음 페이지가 비어 있으면 조회를 멈춘다', async () => {
    const [first] = pages([2, 1]);
    const readPage = vi.fn((index: number | undefined) =>
      Promise.resolve(index === undefined ? first : []),
    );

    await expect(readAllPages<Item>(readPage, (item) => item.seq, 2)).resolves.toHaveLength(2);
    expect(readPage).toHaveBeenCalledTimes(2);
  });
});

describe('pageParams', () => {
  it('첫 페이지는 limit만 보낸다', () => {
    expect(pageParams(50, undefined)).toEqual({ limit: 50 });
  });

  it('다음 페이지는 index를 함께 보낸다', () => {
    expect(pageParams(50, 12)).toEqual({ limit: 50, index: 12 });
  });
});
