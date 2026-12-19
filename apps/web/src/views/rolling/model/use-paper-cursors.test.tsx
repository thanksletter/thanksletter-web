import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as rollingPaper from '@/entities/rolling-paper';
import { loadPaper, noteMutationKey } from '@/entities/rolling-paper';

import { usePaperCursors } from './use-paper-cursors';

vi.mock('@/entities/rolling-paper', async (importOriginal) => ({
  ...(await importOriginal<typeof rollingPaper>()),
  loadPaper: vi.fn(() => Promise.resolve(null)),
}));
vi.mock('@/entities/user', () => ({ readUser: () => ({ name: '민준' }) }));

class FakeSocket extends EventTarget {
  static readonly OPEN = 1;
  static instances: FakeSocket[] = [];
  readyState = 0;
  sent: unknown[] = [];

  constructor(readonly url: string) {
    super();
    FakeSocket.instances.push(this);
  }

  send(data: string) {
    this.sent.push(JSON.parse(data));
  }

  close() {
    this.readyState = 3;
  }

  open() {
    this.readyState = FakeSocket.OPEN;
    this.dispatchEvent(new Event('open'));
  }

  receive(message: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }));
  }
}

function pointer(type: string, pointerType: string) {
  const event = new Event(type);
  Object.assign(event, { pointerType, clientX: 120, clientY: 80 });
  return event;
}

function setup(group = true) {
  const viewport = document.createElement('div');
  const syncNotes = vi.fn();
  const deps = {
    cameraApi: {
      camera: { toPaper: (x: number, y: number) => ({ x: x * 2, y: y * 2 }) },
      getViewport: () => viewport,
    },
    state: {
      access: { group: group ? { id: 'rp1' } : null },
      stored: { key: 'rp1', paperId: 'rp1' },
      syncNotes,
    },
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
        mutationFn: () => Promise.resolve(),
      }),
    }),
    { wrapper },
  );
  return { ...rendered, viewport, syncNotes };
}

describe('usePaperCursors', () => {
  beforeEach(() => {
    FakeSocket.instances = [];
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

  it('나에게 받기 롤링 페이퍼에서는 연결하지 않는다', () => {
    setup(false);

    expect(FakeSocket.instances).toHaveLength(0);
  });

  it('마우스를 움직이면 도화지 좌표로 보내고 터치는 보내지 않는다', () => {
    const { viewport } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    viewport.dispatchEvent(pointer('pointermove', 'touch'));
    viewport.dispatchEvent(pointer('pointermove', 'mouse'));

    expect(socket.sent).toEqual([{ type: 'cursor', x: 240, y: 160, name: '민준' }]);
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

  it('포스트잇 변경 알림을 받으면 잠시 뒤 페이퍼를 다시 조회한다', async () => {
    const { syncNotes } = setup();

    act(() => FakeSocket.instances[0].receive({ userSeq: 7, payload: { type: 'notes' } }));
    await act(() => vi.advanceTimersByTimeAsync(300));

    expect(loadPaper).toHaveBeenCalledWith(expect.anything(), 'rp1');
    expect(syncNotes).toHaveBeenCalledWith('rp1');
  });

  it('내 포스트잇 변경이 성공하면 변경 알림을 보낸다', async () => {
    const { result } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());

    await act(() => result.current.noteMutation.mutateAsync());

    expect(socket.sent).toContainEqual({ type: 'notes' });
  });

  it('화면을 닫으면 떠났다고 알리고 연결을 종료한다', () => {
    const { viewport, unmount } = setup();
    const socket = FakeSocket.instances[0];
    act(() => socket.open());
    viewport.dispatchEvent(pointer('pointermove', 'mouse'));

    unmount();

    expect(socket.sent).toContainEqual({ type: 'leave' });
    expect(socket.readyState).toBe(3);
  });
});
