import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cachedPaper,
  fetchSharePreview,
  forgetPaper,
  joinSharedPaper,
  loadPaper,
  loadPapers,
  refreshPaper,
} from '@/entities/rolling-paper';
import { befriendPaperOwner } from '@/features/befriend-paper-owner';

import { usePaperScreens } from './use-paper-screens';

vi.mock('@thanksletter/api', () => ({
  readErrorMessage: (error: Error) => error.message,
  readErrorStatus: (error: Error) => Number(error.message) || null,
}));
vi.mock('@/entities/friend', () => ({ toneOf: (userSeq: number) => userSeq % 6 }));
vi.mock('@/entities/rolling-paper', () => ({
  cachedPaper: vi.fn(() => null),
  fetchSharePreview: vi.fn(),
  forgetPaper: vi.fn(),
  refreshPaper: vi.fn(),
  joinSharedPaper: vi.fn(),
  linkKey: (token: string) => `link:${token}`,
  linkTokenOf: (key: string) => (key.startsWith('link:') ? key.slice(5) : null),
  loadPaper: vi.fn(),
  loadPapers: vi.fn(),
}));
const user = { signedIn: false };
vi.mock('@/entities/user', () => ({ isSignedIn: () => user.signedIn }));
vi.mock('@/features/befriend-paper-owner', () => ({
  befriendPaperOwner: vi.fn(() => Promise.resolve({ kind: 'none' })),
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
    state: {
      select: vi.fn(),
      openPaper: vi.fn(),
      updatePaper: vi.fn(),
      setTitle: vi.fn(),
      isShown: vi.fn(() => true),
    },
    editor: { close: vi.fn(), session: null as object | null, text: '' },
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
    vi.mocked(loadPaper).mockRejectedValue(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue({ ...PREVIEW, member: true });
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate?.kind).toBe('invalid');
  });

  it.each(['500', '429', 'offline'])(
    '일시적인 오류(%s)로 열지 못하면 다시 시도할 수 있다',
    async (reason) => {
      vi.mocked(loadPaper).mockRejectedValueOnce(new Error(reason));
      const { result, deps } = setup();

      await act(() => result.current.loadPaper('link:token'));

      expect(fetchSharePreview).not.toHaveBeenCalled();
      expect(result.current.gate?.kind).toBe('failed');
      vi.mocked(loadPaper).mockResolvedValue(STORED as Awaited<ReturnType<typeof loadPaper>>);
      await act(() => result.current.retryPaper());
      expect(result.current.gate).toBeNull();
      expect(deps.state.openPaper).toHaveBeenCalledWith('paper00001');
    },
  );

  it('미리보기가 일시적인 오류로 실패하면 다시 시도할 수 있다', async () => {
    vi.mocked(loadPaper).mockRejectedValue(new Error('403'));
    vi.mocked(fetchSharePreview).mockRejectedValue(new Error('503'));
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate?.kind).toBe('failed');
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

    expect(result.current.gate).toMatchObject({
      kind: 'join',
      error: '롤링 페이퍼 비밀번호가 일치하지 않습니다.',
    });
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it('참여 화면이 아니면 참여를 요청하지 않는다', async () => {
    const { result } = setup();

    await act(() => result.current.joinPaper('1234'));

    expect(joinSharedPaper).not.toHaveBeenCalled();
  });
});

describe('usePaperScreens 이미 불러온 롤링 페이퍼', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(cachedPaper)
      .mockReturnValueOnce(STORED as never)
      .mockReturnValue(null);
  });

  it('최신 내용을 기다리지 않고 먼저 표시한 뒤 갱신한다', async () => {
    let finish = (_paper: never) => {};
    vi.mocked(refreshPaper).mockReturnValue(new Promise((done) => (finish = done)));
    const { result, deps } = setup();

    act(() => void result.current.loadPaper('paper00001'));

    expect(deps.state.openPaper).toHaveBeenCalledWith('paper00001');
    expect(deps.state.updatePaper).not.toHaveBeenCalled();
    await act(() => Promise.resolve(finish(STORED as never)));
    expect(deps.state.updatePaper).toHaveBeenCalledWith('paper00001');
    expect(loadPaper).not.toHaveBeenCalled();
  });

  it('볼 수 없게 된 롤링 페이퍼면 저장한 내용을 지우고 확인할 수 없는 화면을 보여 준다', async () => {
    vi.mocked(refreshPaper).mockRejectedValue(new Error('403'));
    vi.mocked(loadPaper).mockRejectedValue(new Error('403'));
    const { result } = setup();

    await act(() => result.current.loadPaper('paper00001'));

    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');
    expect(result.current.gate?.kind).toBe('invalid');
  });

  it('일시적인 오류로 갱신하지 못하면 표시한 내용을 유지하고 알린다', async () => {
    vi.mocked(refreshPaper).mockRejectedValue(new Error('500'));
    const { result, deps } = setup();

    await act(() => result.current.loadPaper('paper00001'));

    expect(result.current.gate).toBeNull();
    expect(forgetPaper).not.toHaveBeenCalled();
    expect(deps.notify).toHaveBeenCalledWith('500');
  });

  it('갱신하는 동안 다른 화면으로 이동하면 이전 롤링 페이퍼를 반영하지 않는다', async () => {
    let finish = (_paper: never) => {};
    vi.mocked(refreshPaper).mockReturnValue(new Promise((done) => (finish = done)));
    vi.mocked(loadPapers).mockResolvedValue([]);
    const { result, deps } = setup();
    act(() => void result.current.loadPaper('paper00001'));
    await act(() => result.current.showHub());

    await act(() => Promise.resolve(finish(STORED as never)));

    expect(deps.state.updatePaper).not.toHaveBeenCalled();
    expect(result.current.view).toBe('hub');
  });

  it('다른 화면으로 이동한 뒤에 볼 수 없게 된 것을 알아도 저장한 내용을 지운다', async () => {
    let fail = (_error: Error) => {};
    vi.mocked(refreshPaper).mockReturnValue(new Promise((_, reject) => (fail = reject)));
    vi.mocked(loadPapers).mockResolvedValue([]);
    const { result } = setup();
    act(() => void result.current.loadPaper('paper00001'));
    await act(() => result.current.showHub());

    await act(() => Promise.resolve(fail(new Error('403'))));

    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');
    expect(result.current.view).toBe('hub');
  });
});

const SHARED = {
  key: 'link:token',
  paperId: 'paper00002',
  linkToken: 'token',
  kind: 'shared',
  name: '가람의 롤링 페이퍼',
};

describe('usePaperScreens 다른 사람의 롤링 페이퍼 참여', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    user.signedIn = true;
    vi.mocked(loadPapers).mockResolvedValue([]);
    vi.mocked(loadPaper).mockResolvedValue(SHARED as never);
  });

  it('로그인한 사용자가 처음 들어오면 참여할지 묻는다', async () => {
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate).toEqual({
      kind: 'join',
      owner: null,
      join: {
        visitPaperId: 'paper00002',
        shareToken: 'token',
        title: '가람의 롤링 페이퍼',
        memberCount: 0,
        passwordRequired: false,
      },
    });
  });

  it('참여하면 참여 화면을 닫고 다시 묻지 않는다', async () => {
    const { result, deps } = setup();
    await act(() => result.current.loadPaper('link:token'));

    await act(() => result.current.joinPaper(''));

    expect(result.current.gate).toBeNull();
    expect(joinSharedPaper).not.toHaveBeenCalled();
    expect(deps.notify).toHaveBeenCalledWith('가람의 롤링 페이퍼에 참여했어요.');
    await act(() => result.current.loadPaper('link:token'));
    expect(result.current.gate).toBeNull();
  });

  it('로그인하지 않았으면 참여할지 묻지 않는다', async () => {
    user.signedIn = false;
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(result.current.gate).toBeNull();
  });

  it('내 롤링 페이퍼를 열면 참여할지 묻지 않는다', async () => {
    vi.mocked(loadPaper).mockResolvedValue({ ...SHARED, key: 'mine', kind: 'mine' } as never);
    const { result } = setup();

    await act(() => result.current.loadPaper('mine'));

    expect(result.current.gate).toBeNull();
  });
});

describe('usePaperScreens 볼 수 없게 된 롤링 페이퍼', () => {
  it('저장한 내용을 지우고 작성하던 내용과 함께 안내 화면을 보여 준다', () => {
    const { result, deps } = setup();
    deps.editor.session = {};
    deps.editor.text = ' 쓰던 글 ';

    act(() => result.current.closePaper(['paper00001']));

    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');
    expect(deps.editor.close).toHaveBeenCalled();
    expect(deps.menus.closeAll).toHaveBeenCalled();
    expect(result.current.gate).toEqual({ kind: 'removed', owner: null, draft: '쓰던 글' });
  });

  it('다른 롤링 페이퍼로 이동하는 중이면 이동을 취소하지 않는다', async () => {
    let finish = (_paper: never) => {};
    vi.mocked(loadPaper).mockReturnValue(new Promise((done) => (finish = done)));
    const { result } = setup();
    let moving = Promise.resolve();
    act(() => {
      moving = result.current.loadPaper('paper00002');
    });

    act(() => result.current.closePaper(['paper00001']));
    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');

    finish({ key: 'paper00002', linkToken: null } as never);
    await act(() => moving);
    expect(result.current.gate).toBeNull();
    expect(result.current.view).toBe('paper');
  });

  it('저장된 다른 롤링 페이퍼를 이미 열었으면 안내 화면으로 바꾸지 않는다', () => {
    const { result, deps } = setup();
    deps.state.isShown.mockReturnValue(false);

    act(() => result.current.closePaper(['paper00001']));

    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');
    expect(result.current.gate).toBeNull();
  });

  it('공유 링크로 연 롤링 페이퍼는 링크와 롤링 페이퍼의 저장한 내용을 모두 지운다', () => {
    const { result } = setup();

    act(() => result.current.closePaper(['link:token', 'paper00001']));

    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'link:token');
    expect(forgetPaper).toHaveBeenCalledWith(expect.anything(), 'paper00001');
  });
});

describe('usePaperScreens 공유 링크 주인과 친구 맺기', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    user.signedIn = true;
    vi.mocked(loadPapers).mockResolvedValue([]);
    vi.mocked(loadPaper).mockResolvedValue(SHARED as never);
    vi.mocked(befriendPaperOwner).mockResolvedValue({
      kind: 'added',
      message: '가람 님과 친구가 되었어요.',
    });
  });

  it('로그인한 사용자가 공유 링크를 열면 주인과 친구를 맺고 안내한다', async () => {
    const { result, deps } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(befriendPaperOwner).toHaveBeenCalledWith(expect.anything(), 'token');
    await waitFor(() => expect(deps.notify).toHaveBeenCalledWith('가람 님과 친구가 되었어요.'));
  });

  it('새로 친구가 되지 않았으면 안내하지 않는다', async () => {
    vi.mocked(befriendPaperOwner).mockResolvedValue({ kind: 'none' });
    const { result, deps } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(befriendPaperOwner).toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it('로그인하지 않았으면 친구 맺기를 요청하지 않는다', async () => {
    user.signedIn = false;
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(befriendPaperOwner).not.toHaveBeenCalled();
  });

  it('내 롤링 페이퍼의 공유 링크면 친구 맺기를 요청하지 않는다', async () => {
    vi.mocked(loadPaper).mockResolvedValue({
      ...SHARED,
      key: 'mine',
      kind: 'mine',
      owner: true,
    } as never);
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    expect(befriendPaperOwner).not.toHaveBeenCalled();
  });

  it('공유 링크가 아닌 주소로 열면 친구 맺기를 요청하지 않는다', async () => {
    vi.mocked(loadPaper).mockResolvedValue(STORED as never);
    const { result } = setup();

    await act(() => result.current.loadPaper('paper00001'));

    expect(befriendPaperOwner).not.toHaveBeenCalled();
  });

  it('공유 링크로 함께 쓰기에 참여하면 주인과 친구를 맺는다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result } = setup();
    await act(() => result.current.loadPaper('link:token'));
    expect(befriendPaperOwner).not.toHaveBeenCalled();
    vi.mocked(loadPaper).mockResolvedValue(STORED as never);
    vi.mocked(cachedPaper)
      .mockReturnValueOnce(null)
      .mockReturnValueOnce(STORED as never);

    await act(() => result.current.joinPaper('1234'));

    expect(befriendPaperOwner).toHaveBeenCalledWith(expect.anything(), 'token');
  });

  it('함께 쓰기에 참여하고 친구가 되면 참여 안내 아래에 친구 안내를 함께 보여 준다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result, deps } = setup();
    await act(() => result.current.loadPaper('link:token'));
    vi.mocked(loadPaper).mockResolvedValue(STORED as never);
    vi.mocked(cachedPaper)
      .mockReturnValueOnce(null)
      .mockReturnValueOnce(STORED as never);

    await act(() => result.current.joinPaper('1234'));

    await waitFor(() =>
      expect(deps.notify).toHaveBeenLastCalledWith(
        `${PREVIEW.title}에 참여했어요.`,
        '가람 님과 친구가 되었어요.',
      ),
    );
  });

  it('참여한 뒤 롤링 페이퍼를 열지 못하면 친구 맺기를 요청하지 않는다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result } = setup();
    await act(() => result.current.loadPaper('link:token'));
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('503'));

    await act(() => result.current.joinPaper('1234'));

    expect(befriendPaperOwner).not.toHaveBeenCalled();
  });

  it('차단되었거나 친구를 삭제한 주인이라 친구 맺기가 막히면 안내 없이 확인할 수 없는 화면을 보여 준다', async () => {
    vi.mocked(befriendPaperOwner).mockResolvedValue({ kind: 'unavailable' });
    vi.mocked(refreshPaper).mockRejectedValue(new Error('404'));
    vi.mocked(fetchSharePreview).mockRejectedValue(new Error('404'));
    vi.mocked(loadPaper)
      .mockResolvedValueOnce(SHARED as never)
      .mockRejectedValue(new Error('404'));
    const { result, deps } = setup();

    await act(() => result.current.loadPaper('link:token'));

    await waitFor(() => expect(result.current.gate?.kind).toBe('invalid'));
    expect(refreshPaper).toHaveBeenCalled();
    expect(forgetPaper).toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it('친구 맺기 API가 없는 서버여서 막혀도 롤링 페이퍼를 다시 열 수 있으면 그대로 보여 준다', async () => {
    vi.mocked(befriendPaperOwner).mockResolvedValue({ kind: 'unavailable' });
    vi.mocked(refreshPaper).mockResolvedValue(SHARED as never);
    const { result, deps } = setup();

    await act(() => result.current.loadPaper('link:token'));

    await waitFor(() => expect(refreshPaper).toHaveBeenCalled());
    expect(result.current.gate?.kind).not.toBe('invalid');
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it('다시 확인한 뒤에도 친구 맺기가 막히면 더 이상 다시 확인하지 않는다', async () => {
    vi.mocked(befriendPaperOwner).mockResolvedValue({ kind: 'unavailable' });
    vi.mocked(refreshPaper).mockRejectedValue(new Error('404'));
    const { result } = setup();

    await act(() => result.current.loadPaper('link:token'));

    await waitFor(() => expect(befriendPaperOwner).toHaveBeenCalledTimes(2));
    expect(refreshPaper).toHaveBeenCalledTimes(1);
  });

  it('참여한 뒤 롤링 페이퍼를 여는 동안 다른 화면으로 이동하면 친구 맺기를 요청하지 않는다', async () => {
    vi.mocked(loadPaper).mockRejectedValueOnce(new Error('403'));
    vi.mocked(fetchSharePreview).mockResolvedValue(PREVIEW);
    vi.mocked(joinSharedPaper).mockResolvedValue('paper00001');
    const { result } = setup();
    await act(() => result.current.loadPaper('link:token'));
    let finishLoad: (paper: never) => void = () => undefined;
    vi.mocked(loadPaper).mockImplementationOnce(
      () => new Promise((resolve) => (finishLoad = resolve)),
    );
    vi.mocked(cachedPaper)
      .mockReturnValueOnce(null)
      .mockReturnValue(STORED as never);

    const joining = act(() => result.current.joinPaper('1234'));
    await waitFor(() => expect(loadPaper).toHaveBeenCalledTimes(2));
    await act(() => result.current.showHub());
    finishLoad(STORED as never);
    await joining;

    expect(befriendPaperOwner).not.toHaveBeenCalled();
    vi.mocked(cachedPaper).mockReset().mockReturnValue(null);
  });
});
