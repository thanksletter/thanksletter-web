import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fetchSharePreview,
  joinSharedPaper,
  loadPaper,
  loadPapers,
} from '@/entities/rolling-paper';

import { usePaperScreens } from './use-paper-screens';

vi.mock('@thanksletter/api', () => ({
  readErrorMessage: (error: Error) => error.message,
}));
vi.mock('@/entities/friend', () => ({ toneOf: (userSeq: number) => userSeq % 6 }));
vi.mock('@/entities/rolling-paper', () => ({
  fetchSharePreview: vi.fn(),
  joinSharedPaper: vi.fn(),
  linkKey: (token: string) => `link:${token}`,
  linkTokenOf: (key: string) => (key.startsWith('link:') ? key.slice(5) : null),
  loadPaper: vi.fn(),
  loadPapers: vi.fn(),
}));
vi.mock('./paper-url', () => ({
  ROUTE_PARAMS: ['of', 'link'],
  normalizeSearch: (search: string) => search,
  writeHistory: vi.fn(),
}));

const PREVIEW = {
  rollingPaperId: 'paper00001',
  title: '개발팀',
  ownerUserSeq: 11,
  ownerNickname: '가람',
  memberCount: 3,
  member: false,
  passwordRequired: true,
};

const STORED = { key: 'paper00001', linkToken: null };

function setup() {
  const deps = {
    state: { select: vi.fn(), openPaper: vi.fn(), setTitle: vi.fn() },
    editor: { close: vi.fn() },
    menus: { closeAll: vi.fn(), setPaperMenu: vi.fn() },
    notify: vi.fn(),
  };
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () => usePaperScreens(deps as unknown as Parameters<typeof usePaperScreens>[0]),
    { wrapper },
  );
  return { result, deps };
}

describe('usePaperScreens 공유 링크 참여', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(loadPapers).mockResolvedValue([]);
  });

  it('멤버가 아닌 함께 쓰기 공유 링크를 열면 참여 화면을 보여 준다', async () => {
    vi.mocked(loadPaper).mockRejectedValue(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(fetchSharePreview).toHaveBeenCalledWith('token');
    expect(result.current.gate).toEqual({
      kind: 'join',
      owner: { key: 'link:token', name: '가람', tone: 5 },
      join: { shareToken: 'token', title: '개발팀', memberCount: 3, passwordRequired: true },
    });
  });

  it('미리보기를 할 수 없는 공유 링크면 확인할 수 없는 화면을 보여 준다', async () => {
    vi.mocked(loadPaper).mockRejectedValue(new Error('404'));
    vi.mocked(fetchSharePreview).mockRejectedValue(new Error('404'));
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate).toEqual({ kind: 'invalid', owner: null });
  });

  it('이미 멤버인데 열지 못하면 확인할 수 없는 화면을 보여 준다', async () => {
    vi.mocked(loadPaper).mockRejectedValue(new Error('500'));
    vi.mocked(fetchSharePreview).mockResolvedValue({ ...PREVIEW, member: true });
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate?.kind).toBe('invalid');
  });

  it('공유 링크가 아닌 롤링 페이퍼를 열지 못하면 미리보기 없이 확인할 수 없는 화면을 보여 준다', async () => {
    vi.mocked(loadPaper).mockResolvedValue(null);
    const { result } = setup();

    await act(() => result.current.loadPaper('paper00001'));

    expect(fetchSharePreview).not.toHaveBeenCalled();
    expect(result.current.gate?.kind).toBe('invalid');
  });

  it('참여하면 비밀번호와 함께 참여를 요청하고 참여한 롤링 페이퍼를 연다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result, deps } = setup();
    await act(() => result.current.loadPaper('link:token'));
    vi.mocked(loadPaper).mockResolvedValue(STORED as Awaited<ReturnType<typeof loadPaper>>);

    await act(() => result.current.joinPaper('1234'));

    expect(joinSharedPaper).toHaveBeenCalledWith('token', '1234');
    expect(deps.notify).toHaveBeenCalledWith('개발팀에 참여했어요.');
    expect(loadPapers).toHaveBeenCalled();
    await waitFor(() => expect(result.current.gate).toBeNull());
    expect(deps.state.openPaper).toHaveBeenCalledWith('paper00001');
  });

  it('비밀번호가 없는 함께 쓰기는 비밀번호 없이 참여를 요청한다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue({ ...PREVIEW, passwordRequired: false });
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result } = setup();
    await act(() => result.current.loadPaper('link:token'));
    vi.mocked(loadPaper).mockResolvedValue(STORED as Awaited<ReturnType<typeof loadPaper>>);

    await act(() => result.current.joinPaper(''));

    expect(joinSharedPaper).toHaveBeenCalledWith('token', null);
  });

  it('참여에 실패하면 오류 문구를 보여 주고 참여 화면을 유지한다', async () => {
    vi.mocked(loadPaper).mockRejectedValue(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockRejectedValue(
      new Error('롤링 페이퍼 비밀번호가 일치하지 않습니다.'),
    );
    const { result, deps } = setup();
    await act(() => result.current.loadPaper('link:token'));

    await act(() => result.current.joinPaper('9999'));

    expect(deps.notify).toHaveBeenCalledWith('롤링 페이퍼 비밀번호가 일치하지 않습니다.');
    expect(result.current.gate?.kind).toBe('join');
  });

  it('참여 화면이 아니면 참여를 요청하지 않는다', async () => {
    const { result } = setup();

    await act(() => result.current.joinPaper('1234'));

    expect(joinSharedPaper).not.toHaveBeenCalled();
  });
});
