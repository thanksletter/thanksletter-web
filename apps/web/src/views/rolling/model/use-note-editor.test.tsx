import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';
import { useSaveNote } from '@/features/write-note';

import type { PaperCamera } from './paper-camera';
import { isGuideSeen } from './paper-guide';
import { useNoteEditor } from './use-note-editor';
import type { PaperState } from './use-paper-state';

const mutateAsync = vi.fn();
vi.mock('@/features/write-note', () => ({ useSaveNote: vi.fn() }));

const camera = {
  rect: () => new DOMRect(0, 0, 800, 600),
  view: { x: 0, y: 0, scale: 1 },
  glide: vi.fn(),
  set: vi.fn(),
  shift: vi.fn(),
  apply: vi.fn(),
} as unknown as PaperCamera;

const NOTE = {
  id: 'note',
  author: '가람',
  authorUserSeq: 1,
  mine: true,
  x: 10,
  y: 20,
  color: 'blue',
  tilt: 2,
  text: '처음',
};

function mount(paperId = 'paper', notes: RollingNote[] = [], welcome = false) {
  const state = {
    welcome,
    stored: { paperId, key: paperId },
    owner: paperId,
    notes,
    setSelectBar: vi.fn(),
    setWelcome: vi.fn(),
    syncNotes: vi.fn(),
    select: vi.fn(),
  } as unknown as PaperState;
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useNoteEditor(camera, state, vi.fn()), { wrapper });
}

function refresh(paperId = 'paper', notes: RollingNote[] = []) {
  const next = mount(paperId, notes);
  act(() => next.result.current.restore());
  return next.result.current;
}

beforeEach(() => {
  mutateAsync.mockReset();
  vi.mocked(useSaveNote).mockReturnValue({
    mutateAsync,
    isPending: false,
  } as unknown as ReturnType<typeof useSaveNote>);
});

describe('useNoteEditor 새로고침', () => {
  beforeEach(() => {
    sessionStorage.clear();
    saveUser('가람', 1);
  });

  it('작성 중인 포스트잇의 글과 색, 위치를 복원한다', () => {
    const { result, unmount } = mount();
    act(() => result.current.open({ x: 500, y: 400 }));
    act(() => {
      result.current.setText('쓰던 글');
      result.current.setColor('pink');
    });
    const { x: left, y: top } = result.current.session ?? {};
    unmount();

    const restored = refresh();

    expect(restored.text).toBe('쓰던 글');
    expect(restored.color).toBe('pink');
    expect(restored.session).toMatchObject({ x: left, y: top, editing: null });
  });

  it('수정 중이던 포스트잇은 수정 상태로 복원한다', () => {
    const { result, unmount } = mount('paper', [NOTE]);
    act(() => result.current.open(NOTE, NOTE));
    act(() => result.current.setText('고친 글'));
    unmount();

    const restored = refresh('paper', [NOTE]);

    expect(restored.text).toBe('고친 글');
    expect(restored.session?.editing).toEqual(NOTE);
  });

  it('작성을 닫으면 복원하지 않는다', () => {
    const { result, unmount } = mount();
    act(() => result.current.open({ x: 500, y: 400 }));
    act(() => result.current.setText('쓰던 글'));
    act(() => result.current.close());
    unmount();

    expect(refresh().session).toBeNull();
  });

  it('다른 롤링 페이퍼나 다른 사용자에게는 복원하지 않는다', () => {
    const { result, unmount } = mount();
    act(() => result.current.open({ x: 500, y: 400 }));
    act(() => result.current.setText('쓰던 글'));
    unmount();

    expect(refresh('other').session).toBeNull();
    saveUser('나래', 2);
    expect(refresh().session).toBeNull();
  });
});

describe('useNoteEditor 환영 안내', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
  });

  it('환영 안내가 떠 있을 때 포스트잇을 쓰기 시작하면 안내를 확인한 것으로 저장한다', () => {
    const { result } = mount('paper', [], true);

    act(() => result.current.open({ x: 500, y: 400 }));
    act(() => result.current.close());

    expect(isGuideSeen('WELCOME', undefined)).toBe(true);
  });

  it('환영 안내가 없을 때는 안내 확인 기록을 남기지 않는다', () => {
    const { result } = mount();

    act(() => result.current.open({ x: 500, y: 400 }));

    expect(isGuideSeen('WELCOME', undefined)).toBe(false);
  });
});

describe('useNoteEditor 저장', () => {
  beforeEach(() => {
    sessionStorage.clear();
    saveUser('가람', 1);
  });

  async function write() {
    const { result } = mount();
    act(() => result.current.open({ x: 500, y: 400 }));
    act(() => result.current.setText('쓰던 글'));
    await act(async () => {
      result.current.save();
      await Promise.resolve();
    });
    return result;
  }

  it('저장에 실패하면 작성 화면과 글을 유지하고 새로고침해도 복원한다', async () => {
    mutateAsync.mockRejectedValueOnce(new Error('실패'));

    const result = await write();

    expect(result.current.session).not.toBeNull();
    expect(result.current.text).toBe('쓰던 글');
    expect(refresh().text).toBe('쓰던 글');
  });

  it('저장에 성공하면 작성 화면을 닫고 초안을 삭제한다', async () => {
    mutateAsync.mockResolvedValueOnce({ note: NOTE, message: '저장' });

    const result = await write();

    expect(result.current.session).toBeNull();
    expect(refresh().session).toBeNull();
  });

  it('저장하는 동안 다시 누르면 한 번만 요청한다', async () => {
    mutateAsync.mockReturnValueOnce(new Promise(() => undefined));
    const result = await write();

    act(() => result.current.save());

    expect(mutateAsync).toHaveBeenCalledTimes(1);
  });

  it('저장하는 동안에는 포스트잇을 옮기거나 크기를 변경할 수 없다', () => {
    vi.mocked(useSaveNote).mockReturnValue({
      mutateAsync,
      isPending: true,
    } as unknown as ReturnType<typeof useSaveNote>);

    const { result } = mount();

    expect(result.current.startDrag).toBeUndefined();
    expect(result.current.startResize).toBeUndefined();
  });
});
