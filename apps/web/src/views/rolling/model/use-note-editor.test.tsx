import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';

import type { PaperCamera } from './paper-camera';
import { useNoteEditor } from './use-note-editor';
import type { PaperState } from './use-paper-state';

const camera = {
  rect: () => new DOMRect(0, 0, 800, 600),
  view: { x: 0, y: 0, scale: 1 },
  glide: vi.fn(),
  set: vi.fn(),
  shift: vi.fn(),
  apply: vi.fn(),
} as unknown as PaperCamera;

const NOTE = { id: 'note', author: '가람', x: 10, y: 20, color: 'blue', tilt: 2, text: '처음' };

function mount(paperId = 'paper', notes: RollingNote[] = []) {
  const state = {
    stored: { paperId, key: paperId },
    owner: paperId,
    notes,
    setSelectBar: vi.fn(),
    setWelcome: vi.fn(),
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
