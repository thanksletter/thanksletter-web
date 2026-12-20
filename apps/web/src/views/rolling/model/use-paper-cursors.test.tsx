import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { HTTPError } from '@thanksletter/api';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as rollingPaper from '@/entities/rolling-paper';
import { noteMutationKey, refreshPaper } from '@/entities/rolling-paper';

import { usePaperCursors } from './use-paper-cursors';

vi.mock('@/entities/rolling-paper', async (importOriginal) => ({
  ...(await importOriginal<typeof rollingPaper>()),
  refreshPaper: vi.fn(() => Promise.resolve(null)),
}));
const user = { signedIn: true };
const readProfile = vi.fn(() => Promise.resolve({}));

vi.mock('@/entities/user', () => ({
  isSignedIn: () => user.signedIn,
  readUser: () => ({ name: '민준' }),
  readUserSeq: () => 1,
  myProfileQuery: () => ({ queryKey: ['me'], queryFn: () => readProfile(), staleTime: 60_000 }),
}));

class FakeSocket extends EventTarget {
  static readonly OPEN = 1;
  static instances: FakeSocket[] = [];
  readyState = 0;
  sent: unknown[] = [];
  tabs = new Set<unknown>();

  constructor(readonly url: string) {
    super();
    FakeSocket.instances.push(this);
  }

  send(data: string) {
    const { tab, ...payload } = JSON.parse(data) as Record<string, unknown>;
    if (payload.type !== 'notes') this.tabs.add(tab);
    this.sent.push(payload);
  }

  close() {
    this.readyState = 3;
  }

  open() {
    this.readyState = FakeSocket.OPEN;
    this.dispatchEvent(new Event('open'));
  }

  drop() {
    this.readyState = 3;
    this.dispatchEvent(new CloseEvent('close', { code: 1006 }));
  }

  receive(message: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }));
  }
}

function pointer(type: string, pointerType: string, clientX = 120, pointerId = 1) {
  const event = new Event(type);
  Object.assign(event, { pointerType, pointerId, clientX, clientY: 80 });
  return event;
}

const HELLO = { type: 'hello', ask: true, x: null, y: null, name: '민준', shape: 'arrow', tone: 2 };
const at = (x: number) => ({ type: 'cursor', x, y: 160, name: '민준', shape: 'arrow', tone: 2 });

const camera = { offset: 0 };
const noteSaving = { promise: Promise.resolve() };

function setup(group = true, active = true) {
  const viewport = document.createElement('div');
  const syncNotes = vi.fn();
  const onAccessLost = vi.fn();
  const deps = {
    onAccessLost,
    cameraApi: {
      camera: { toPaper: (x: number, y: number) => ({ x: x * 2 - camera.offset, y: y * 2 }) },
      getViewport: () => viewport,
    },
    state: {
      access: { group: group ? { id: 'rp1' } : null },
      stored: { key: 'rp1', paperId: 'rp1' },
      syncNotes,
    },
    active,
  };
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const rendered = renderHook(
    () => ({
      paperCursors: usePaperCursors(deps as unknown as Parameters<typeof usePaperCursors>[0]),
      noteMutation: useMutation({
        mutationKey: noteMutationKey,
        mutationFn: () => noteSaving.promise,
      }),
    }),
    { wrapper },
  );
  return { ...rendered, viewport, syncNotes, onAccessLost, deps };
}

describe('usePaperCursors', () => {
  beforeEach(() => {
    FakeSocket.instances = [];
    camera.offset = 0;
    noteSaving.promise = Promise.resolve();
    vi.mocked(refreshPaper).mockClear();
    user.signedIn = true;
    localStorage.clear();
    vi.stubGlobal('WebSocket', FakeSocket);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('함께 쓰기 롤링 페이퍼를 열면 커서 공유에 연결한다', () => {
    setup();

    expect(FakeSocket.instances).toHaveLength(1);
    expect(FakeSocket.instances[0].url).toBe(
      `ws://${window.location.host}/api/rolling-papers/rp1/cursors`,
    );
  });

  it('나에게 받기 롤링 페이퍼를 열어도 커서 공유에 연결한다', () => {
    setup(false);

    expect(FakeSocket.instances).toHaveLength(1);
    expect(FakeSocket.instances[0].url).toBe(
      `ws://${window.location.host}/api/rolling-papers/rp1/cursors`,
    );
  });

  it('로그인하지 않았으면 연결하지 않는다', () => {
    user.signedIn = false;
    setup(false);

    expect(FakeSocket.instances).toHaveLength(0);
  });

  it('목록이나 안내 화면에서는 연결하지 않는다', () => {
    setup(true, false);

    expect(FakeSocket.instances).toHaveLength(0);
  });

  it('마우스를 움직이면 도화지 좌표로 보낸다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointermove', 'mouse'));

    expect(socket.sent).toEqual([HELLO, at(240)]);
  });

  it('손가락을 대지 않은 터치 이동은 보내지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointermove', 'touch'));

    expect(socket.sent).toEqual([HELLO]);
  });

  it('한 손가락을 대고 움직이면 터치 위치를 보낸다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100));
    vi.advanceTimersByTime(100);
    viewport.dispatchEvent(pointer('pointermove', 'touch', 130));
    vi.advanceTimersByTime(16);

    expect(socket.sent).toEqual([HELLO, at(200), at(260)]);
  });

  it('손가락을 떼면 2초 동안 커서를 남긴 뒤 숨긴다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100));
    window.dispatchEvent(pointer('pointerup', 'touch', 100));
    viewport.dispatchEvent(pointer('pointerleave', 'touch', 100));
    vi.advanceTimersByTime(1_999);
    expect(socket.sent).toEqual([HELLO, at(200)]);

    vi.advanceTimersByTime(1);
    expect(socket.sent).toEqual([HELLO, at(200), { type: 'leave' }]);
  });

  it('2초 안에 다시 누르면 커서를 숨기지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100));
    window.dispatchEvent(pointer('pointerup', 'touch', 100));
    vi.advanceTimersByTime(1_000);
    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100, 2));
    vi.advanceTimersByTime(3_000);

    expect(socket.sent).not.toContainEqual({ type: 'leave' });
  });

  it('두 손가락으로 확대하는 동안에는 보내지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100, 1));
    viewport.dispatchEvent(pointer('pointerdown', 'touch', 300, 2));
    vi.advanceTimersByTime(100);
    viewport.dispatchEvent(pointer('pointermove', 'touch', 140, 1));
    viewport.dispatchEvent(pointer('pointermove', 'touch', 340, 2));
    vi.advanceTimersByTime(200);

    expect(socket.sent).toEqual([HELLO]);
  });

  it('확대를 시작하기 전에 기다리던 위치는 보내지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100, 1));
    vi.advanceTimersByTime(20);
    viewport.dispatchEvent(pointer('pointermove', 'touch', 110, 1));
    vi.advanceTimersByTime(20);
    viewport.dispatchEvent(pointer('pointerdown', 'touch', 300, 2));
    vi.advanceTimersByTime(200);

    expect(socket.sent).toEqual([HELLO, at(200)]);
  });

  it('화면을 끌어 이동하면 이동을 반영한 도화지 좌표를 보낸다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100));
    vi.advanceTimersByTime(100);
    viewport.dispatchEvent(pointer('pointermove', 'touch', 150));
    camera.offset = 100;
    vi.advanceTimersByTime(16);

    expect(socket.sent).toEqual([HELLO, at(200)]);
  });

  it('터치를 뗀 뒤 마우스를 움직이면 커서를 숨기지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointerdown', 'touch', 100));
    window.dispatchEvent(pointer('pointerup', 'touch', 100));
    vi.advanceTimersByTime(1_000);
    viewport.dispatchEvent(pointer('pointermove', 'mouse', 120));
    vi.advanceTimersByTime(3_000);

    expect(socket.sent).not.toContainEqual({ type: 'leave' });
  });

  it('다른 멤버의 커서 위치를 받으면 표시할 커서에 추가한다', () => {
    const { result } = setup();

    act(() =>
      FakeSocket.instances[0].receive({
        userSeq: 7,
        payload: { type: 'cursor', x: 1, y: 2, name: '서연' },
      }),
    );

    expect(result.current.paperCursors.cursors.get(7)?.name).toBe('서연');
  });

  it('연결마다 같은 탭 번호를 함께 보낸다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointermove', 'mouse'));
    viewport.dispatchEvent(pointer('pointerleave', 'mouse'));

    expect(socket.sent).toHaveLength(3);
    expect([...socket.tabs]).toEqual([expect.any(String)]);
  });

  it('연결에 실패할 때마다 로그인 상태를 새로 확인하고 다시 연결한다', async () => {
    setup();
    readProfile.mockClear();

    act(() => FakeSocket.instances[0].drop());
    await act(() => vi.advanceTimersByTimeAsync(500));
    act(() => FakeSocket.instances[1].drop());
    await act(() => vi.advanceTimersByTimeAsync(1_000));

    expect(readProfile).toHaveBeenCalledTimes(2);
    expect(FakeSocket.instances).toHaveLength(3);
  });

  it('오래 소식이 없는 멤버의 커서를 지운다', async () => {
    const { result } = setup();
    act(() =>
      FakeSocket.instances[0].receive({
        userSeq: 7,
        payload: { type: 'cursor', x: 1, y: 2, name: '서연' },
      }),
    );

    await act(() => vi.advanceTimersByTimeAsync(30_000));

    expect(result.current.paperCursors.cursors.size).toBe(0);
  });

  it('포스트잇 저장이 일부만 실패해도 다른 사용자에게 변경을 알린다', async () => {
    noteSaving.promise = Promise.reject(new Error('크기 저장 실패'));
    const { result } = setup();
    act(() => FakeSocket.instances[0].open());

    await act(async () => {
      await result.current.noteMutation.mutateAsync().catch(() => undefined);
    });

    expect(FakeSocket.instances[0].sent).toContainEqual({ type: 'notes' });
  });

  it('포스트잇 변경 알림을 받으면 잠시 뒤 페이퍼를 다시 조회한다', async () => {
    const { syncNotes } = setup();

    act(() => FakeSocket.instances[0].receive({ userSeq: 7, payload: { type: 'notes' } }));
    await act(() => vi.advanceTimersByTimeAsync(300));

    expect(refreshPaper).toHaveBeenCalledWith(expect.anything(), 'rp1');
    expect(syncNotes).toHaveBeenCalledWith('rp1');
  });

  it('다시 조회하는 동안 화면을 떠나면 도착한 포스트잇을 확인한 것으로 저장하지 않는다', async () => {
    let finish = (_paper: never) => {};
    vi.mocked(refreshPaper).mockReturnValueOnce(new Promise((done) => (finish = done)));
    const { syncNotes, unmount } = setup();
    act(() => FakeSocket.instances[0].receive({ userSeq: 7, payload: { type: 'notes' } }));
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(refreshPaper).toHaveBeenCalled();

    unmount();
    await act(() => Promise.resolve(finish({ key: 'rp1' } as never)));

    expect(syncNotes).not.toHaveBeenCalled();
  });

  it('처음 연결되면 연결하는 동안 변경된 포스트잇을 다시 조회한다', async () => {
    setup();

    act(() => FakeSocket.instances[0].open());
    await act(() => vi.advanceTimersByTimeAsync(300));

    expect(refreshPaper).toHaveBeenCalledOnce();
  });

  it('다시 조회하지 못하면 두 번까지 다시 시도한다', async () => {
    vi.mocked(refreshPaper)
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('offline'));
    setup();

    act(() => FakeSocket.instances[0].receive({ userSeq: 7, payload: { type: 'notes' } }));
    await act(() => vi.advanceTimersByTimeAsync(5_000));

    expect(refreshPaper).toHaveBeenCalledTimes(3);
  });

  it('내 포스트잇을 저장하는 동안에는 저장을 마친 뒤 다시 조회한다', async () => {
    let finishSaving: () => void = () => undefined;
    noteSaving.promise = new Promise((resolve) => {
      finishSaving = resolve;
    });
    const { result } = setup();
    act(() => result.current.noteMutation.mutate());
    await act(() => vi.advanceTimersByTimeAsync(0));

    act(() => FakeSocket.instances[0].receive({ userSeq: 7, payload: { type: 'notes' } }));
    await act(() => vi.advanceTimersByTimeAsync(1_000));
    expect(refreshPaper).not.toHaveBeenCalled();

    finishSaving();
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(refreshPaper).toHaveBeenCalledOnce();
  });

  it('내 포스트잇 변경이 성공하면 변경 알림을 보낸다', async () => {
    const { result } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    await act(() => result.current.noteMutation.mutateAsync());

    expect(socket.sent).toContainEqual({ type: 'notes' });
  });

  it('새로 접속한 멤버의 요청에만 내 접속을 알리고 응답에는 다시 응답하지 않는다', () => {
    setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    act(() => socket.receive({ userSeq: 7, payload: { type: 'hello', ask: true, name: '서연' } }));
    act(() => socket.receive({ userSeq: 8, payload: { type: 'hello', ask: false, name: '하늘' } }));
    act(() => socket.receive({ userSeq: 9, payload: { type: 'hello', name: '준호' } }));

    expect(socket.sent.filter((payload) => (payload as { type: string }).type === 'hello')).toEqual(
      [
        { type: 'hello', ask: true, x: null, y: null, name: '민준', shape: 'arrow', tone: 2 },
        { type: 'hello', ask: false, x: null, y: null, name: '민준', shape: 'arrow', tone: 2 },
      ],
    );
  });

  it('커서 모양과 색을 바꾸면 저장하고 다른 멤버에게 알린다', () => {
    const { result } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    act(() => result.current.paperCursors.setStyle({ shape: 'star', tone: 7 }));

    expect(result.current.paperCursors.style).toEqual({ shape: 'star', tone: 7 });
    expect(JSON.parse(localStorage.getItem('thanksletter.cursor-style') ?? 'null')).toEqual({
      shape: 'star',
      tone: 7,
    });
    expect(socket.sent).toContainEqual({
      type: 'hello',
      ask: false,
      x: null,
      y: null,
      name: '민준',
      shape: 'star',
      tone: 7,
    });
  });

  it('일정 시간마다 접속을 다시 알린다', async () => {
    setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    await act(() => vi.advanceTimersByTimeAsync(10_000));

    expect(
      socket.sent.filter((payload) => (payload as { type: string }).type === 'hello'),
    ).toHaveLength(2);
  });

  it('화면을 닫으면 떠났다고 알리고 연결을 종료한다', () => {
    const { viewport, unmount } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());
    viewport.dispatchEvent(pointer('pointermove', 'mouse'));

    unmount();

    expect(socket.sent).toContainEqual({ type: 'bye' });
    expect(socket.readyState).toBe(3);
  });
});

describe('usePaperCursors 권한 확인', () => {
  const failed = (status: number) =>
    new HTTPError(new Response(null, { status }), new Request('http://localhost'), {} as never);

  beforeEach(() => {
    FakeSocket.instances = [];
    user.signedIn = true;
    vi.mocked(refreshPaper).mockReset();
    vi.stubGlobal('WebSocket', FakeSocket);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  async function reject() {
    const rendered = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());
    await act(async () => {
      socket.dispatchEvent(new CloseEvent('close', { code: 1008 }));
      await vi.advanceTimersByTimeAsync(1_000);
    });
    return rendered;
  }

  it.each([403, 404])('조회가 거절되면(%s) 볼 수 없게 됐다고 알린다', async (status) => {
    vi.mocked(refreshPaper).mockRejectedValue(failed(status));

    const { onAccessLost } = await reject();

    expect(onAccessLost).toHaveBeenCalledExactlyOnceWith(['rp1']);
    expect(FakeSocket.instances).toHaveLength(1);
  });

  it('조회에 성공하면 화면을 유지하고 다시 연결한다', async () => {
    vi.mocked(refreshPaper).mockResolvedValue({ key: 'rp1' } as never);

    const { onAccessLost, syncNotes } = await reject();

    expect(onAccessLost).not.toHaveBeenCalled();
    expect(syncNotes).toHaveBeenCalledWith('rp1');
    expect(FakeSocket.instances).toHaveLength(2);
  });

  it('일시적인 오류면 화면을 유지하고 다시 확인한다', async () => {
    vi.mocked(refreshPaper).mockRejectedValueOnce(failed(503)).mockRejectedValueOnce(failed(403));

    const { onAccessLost } = await reject();
    expect(onAccessLost).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(5_000));
    expect(onAccessLost).toHaveBeenCalledOnce();
  });

  it('로그인이 만료됐으면 권한이 없어졌다고 알리지 않는다', async () => {
    vi.mocked(refreshPaper).mockRejectedValue(failed(401));

    const { onAccessLost } = await reject();

    expect(onAccessLost).not.toHaveBeenCalled();
    expect(FakeSocket.instances).toHaveLength(1);
  });

  it('확인하는 동안 화면을 떠나면 알리지 않는다', async () => {
    let fail = (_error: Error) => {};
    vi.mocked(refreshPaper).mockReturnValue(new Promise((_, rejectPaper) => (fail = rejectPaper)));
    const { onAccessLost, unmount } = await reject();

    unmount();
    await act(() => Promise.resolve(fail(failed(403))));

    expect(onAccessLost).not.toHaveBeenCalled();
  });

  it('다시 연결하기 전에 권한이 없어져 연결이 거절되면 알린다', async () => {
    vi.mocked(refreshPaper)
      .mockResolvedValueOnce({ key: 'rp1' } as never)
      .mockRejectedValueOnce(failed(403));
    const { onAccessLost } = await reject();
    expect(FakeSocket.instances).toHaveLength(2);

    await act(async () => {
      FakeSocket.instances[1].dispatchEvent(new CloseEvent('close', { code: 1006 }));
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(onAccessLost).toHaveBeenCalledExactlyOnceWith(['rp1']);
  });

  it('연결에 실패한 뒤 조회에 성공하면 포스트잇을 화면에 맞춘다', async () => {
    vi.mocked(refreshPaper).mockResolvedValue({ key: 'rp1' } as never);
    const { syncNotes } = setup();

    await act(async () => {
      FakeSocket.instances[0].dispatchEvent(new CloseEvent('close', { code: 1006 }));
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(syncNotes).toHaveBeenCalledWith('rp1');
  });

  it('확인하는 동안 같은 롤링 페이퍼를 다른 주소로 다시 열면 이전 주소만 알린다', async () => {
    let fail = (_error: Error) => {};
    vi.mocked(refreshPaper)
      .mockReturnValueOnce(new Promise((_, rejectPaper) => (fail = rejectPaper)))
      .mockReturnValue(new Promise(() => {}));
    const { onAccessLost, deps, rerender } = await reject();

    deps.state.stored = { key: 'link:new', paperId: 'rp1' };
    rerender();
    await act(() => Promise.resolve(fail(failed(404))));

    expect(onAccessLost).toHaveBeenCalledExactlyOnceWith(['rp1']);
  });

  it('확인하는 동안 같은 롤링 페이퍼를 다른 주소로 다시 열면 새 주소로 확인하고 다시 연결한다', async () => {
    let fail = (_error: Error) => {};
    vi.mocked(refreshPaper)
      .mockReturnValueOnce(new Promise((_, rejectPaper) => (fail = rejectPaper)))
      .mockResolvedValue({ key: 'link:new' } as never);
    const { deps, rerender, syncNotes } = await reject();

    deps.state.stored = { key: 'link:new', paperId: 'rp1' };
    rerender();
    await act(async () => {
      fail(failed(404));
      await vi.advanceTimersByTimeAsync(1_000);
    });

    expect(syncNotes).toHaveBeenCalledWith('link:new');
    expect(FakeSocket.instances).toHaveLength(2);
  });

  it('늦게 도착한 이전 확인 결과는 반영하지 않는다', async () => {
    let fail = (_error: Error) => {};
    vi.mocked(refreshPaper)
      .mockReturnValueOnce(new Promise((_, rejectPaper) => (fail = rejectPaper)))
      .mockResolvedValue({ key: 'rp1' } as never);
    const { onAccessLost } = setup();

    await act(async () => {
      FakeSocket.instances[0].dispatchEvent(new CloseEvent('close', { code: 1006 }));
      await vi.advanceTimersByTimeAsync(10_000);
    });
    await act(async () => {
      FakeSocket.instances[1].dispatchEvent(new CloseEvent('close', { code: 1006 }));
      await vi.advanceTimersByTimeAsync(0);
    });
    await act(() => Promise.resolve(fail(failed(403))));

    expect(onAccessLost).not.toHaveBeenCalled();
  });
});
