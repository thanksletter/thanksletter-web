import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MINE } from '../model/stored-paper';
import {
  cachedPaper,
  forgetPaper,
  loadPaper,
  loadPapers,
  noteMutationKey,
  prefetchPaper,
  refreshPaper,
  setPaper,
  setPaperNotes,
} from './paper-queries';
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

  it('목록을 이미 불러왔으면 내 롤링 페이퍼를 한 번의 요청으로 연다', async () => {
    const queryClient = new QueryClient();
    await loadPapers(queryClient);
    vi.mocked(fetchPaperList).mockClear();

    await loadPaper(queryClient, MINE);

    expect(fetchPaperList).not.toHaveBeenCalled();
    expect(vi.mocked(fetchPaper).mock.calls).toEqual([['mine000001']]);
  });

  it('불러온 목록의 내 롤링 페이퍼가 없어졌으면 목록을 다시 조회한다', async () => {
    const queryClient = new QueryClient();
    await loadPapers(queryClient);
    vi.mocked(fetchPaperList).mockResolvedValue([summary('mine000002', true)]);
    vi.mocked(fetchPaper).mockRejectedValueOnce(new Error('404'));

    await loadPaper(queryClient, MINE);

    expect(vi.mocked(fetchPaper).mock.calls).toEqual([['mine000001'], ['mine000002']]);
  });

  it('최신 내용을 조회하는 동안 포스트잇을 수정하면 수정 전 응답으로 덮어쓰지 않는다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);
    const detail = { ...summary('mine000001', true), shareToken: null };
    vi.mocked(fetchPaper)
      .mockClear()
      .mockImplementationOnce(async () => {
        await queryClient
          .getMutationCache()
          .build(queryClient, {
            mutationKey: noteMutationKey,
            mutationFn: () => Promise.resolve(),
            onMutate: () => setPaperNotes(queryClient, MINE, () => [{ id: 'note000001' } as never]),
          })
          .execute(undefined);
        return { ...detail, title: '수정 전' };
      })
      .mockResolvedValueOnce({ ...detail, title: '수정 후' });

    await refreshPaper(queryClient, MINE);

    expect(fetchPaper).toHaveBeenCalledTimes(2);
    expect(cachedPaper(queryClient, MINE)?.name).toBe('수정 후');
  });

  it('포스트잇을 저장하는 중이면 저장이 끝난 뒤 조회해 저장한 위치와 다른 멤버의 변경을 반영한다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);
    const postIt = {
      postItId: 'note000001',
      authorName: '가람',
      authorUserSeq: 1,
      mine: true,
      content: '고마워',
      colorCode: 'BLUE',
      displayStyle: 'NOTE',
      textSize: 'M',
      positionX: 10,
      positionY: 10,
      width: 220,
      height: 140,
      rotation: 0,
    };
    const server = { ...summary('mine000001', true), shareToken: null, postIts: [postIt] };
    vi.mocked(fetchPaper)
      .mockClear()
      .mockImplementation(() => Promise.resolve({ ...server }));
    let finish = () => {};
    const moving = queryClient
      .getMutationCache()
      .build(queryClient, {
        mutationKey: noteMutationKey,
        mutationFn: () => new Promise<void>((done) => (finish = done)),
      })
      .execute({ paperKey: MINE });

    const refreshed = refreshPaper(queryClient, MINE);
    await new Promise((done) => setTimeout(done));
    server.postIts = [
      { ...postIt, positionX: 500 },
      { ...postIt, postItId: 'note000002' },
    ];
    finish();
    await moving;
    await refreshed;

    expect(cachedPaper(queryClient, MINE)?.notes.map(({ id, x }) => [id, x])).toEqual([
      ['note000001', 500],
      ['note000002', 10],
    ]);
  });

  it('다른 롤링 페이퍼의 포스트잇을 저장하는 중에도 최신 내용을 반영한다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);
    void queryClient
      .getMutationCache()
      .build(queryClient, {
        mutationKey: noteMutationKey,
        mutationFn: () => new Promise<void>(() => {}),
      })
      .execute({ paperKey: 'other00001' });
    vi.mocked(fetchPaper)
      .mockClear()
      .mockResolvedValueOnce({
        ...summary('mine000001', true),
        shareToken: null,
        title: '최신 이름',
      });

    await refreshPaper(queryClient, MINE);

    expect(fetchPaper).toHaveBeenCalledOnce();
    expect(cachedPaper(queryClient, MINE)?.name).toBe('최신 이름');
  });

  it('최신 내용을 조회하는 동안 이름을 변경하면 변경 전 응답으로 덮어쓰지 않는다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);
    const detail = { ...summary('mine000001', true), shareToken: null };
    vi.mocked(fetchPaper)
      .mockImplementationOnce(() => {
        setPaper(queryClient, MINE, { name: '새 이름' });
        return Promise.resolve(detail);
      })
      .mockResolvedValueOnce({ ...detail, title: '새 이름' });

    await refreshPaper(queryClient, MINE);

    expect(cachedPaper(queryClient, MINE)?.name).toBe('새 이름');
  });

  it('이미 불러온 롤링 페이퍼는 미리 조회하지 않는다', async () => {
    const queryClient = new QueryClient();
    await prefetchPaper(queryClient, 'mine000001');
    await prefetchPaper(queryClient, 'mine000001');

    expect(fetchPaper).toHaveBeenCalledOnce();
  });

  it('수정이 계속되면 세 번까지만 조회하고 화면의 내용을 유지한다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);
    vi.mocked(fetchPaper)
      .mockClear()
      .mockImplementation(() => {
        const count = vi.mocked(fetchPaper).mock.calls.length;
        setPaper(queryClient, MINE, { name: `수정 ${count}` });
        return Promise.resolve({ ...summary('mine000001', true), shareToken: null });
      });

    const paper = await refreshPaper(queryClient, MINE);

    expect(fetchPaper).toHaveBeenCalledTimes(3);
    expect(paper?.name).toBe('수정 3');
  });

  it('열 수 없는 롤링 페이퍼를 불러온 내용에서 제외한다', async () => {
    const queryClient = new QueryClient();
    await loadPaper(queryClient, MINE);

    forgetPaper(queryClient, MINE);

    expect(cachedPaper(queryClient, MINE)).toBeNull();
  });
});
