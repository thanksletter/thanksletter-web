import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MINE } from '../model/stored-paper';
import { loadPaper, loadPapers } from './paper-queries';
import { fetchPaper, fetchPaperList } from './rolling-paper-api';

vi.mock('./rolling-paper-api', () => ({ fetchPaper: vi.fn(), fetchPaperList: vi.fn() }));

const summary = (rollingPaperId: string, owner: boolean) => ({
  rollingPaperSeq: 1,
  rollingPaperId,
  paperType: 'PERSONAL' as const,
  title: '내 롤링 페이퍼',
  description: null,
  backgroundColor: 'CREAM',
  backgroundPattern: 'DOTS',
  owner,
  ownerNickname: '가람',
  postIts: [],
});

describe('롤링 페이퍼 조회', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchPaperList).mockResolvedValue([
      summary('friend0001', false),
      summary('mine000001', true),
    ]);
    vi.mocked(fetchPaper).mockResolvedValue({ ...summary('mine000001', true), shareToken: null });
  });

  it('목록은 상세를 조회하지 않고 한 번의 요청으로 불러온다', async () => {
    const papers = await loadPapers(new QueryClient());

    expect(papers.map((paper) => paper.key)).toEqual(['friend0001', MINE]);
    expect(fetchPaperList).toHaveBeenCalledOnce();
    expect(fetchPaper).not.toHaveBeenCalled();
  });

  it('내 롤링 페이퍼를 열면 내 것만 상세를 조회한다', async () => {
    await loadPaper(new QueryClient(), MINE);

    expect(vi.mocked(fetchPaper).mock.calls).toEqual([['mine000001']]);
  });
});
