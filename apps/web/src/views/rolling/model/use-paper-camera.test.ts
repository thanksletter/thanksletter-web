import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';

import { usePaperCamera } from './use-paper-camera';

const noteAt = (x: number, y: number) => [{ id: 'note000001', x, y } as RollingNote];

describe('usePaperCamera', () => {
  it('화면을 맞춘 뒤 움직이지 않았으면 옮겨진 포스트잇에 다시 맞춘다', () => {
    const { result } = renderHook(() => usePaperCamera());
    act(() => result.current.fit(noteAt(100, 100)));
    const before = result.current.camera.view;

    act(() => result.current.refit(noteAt(2000, 1500)));

    expect(result.current.camera.view).not.toEqual(before);
  });

  it('사용자가 화면을 움직였으면 그 위치를 유지한다', () => {
    const { result } = renderHook(() => usePaperCamera());
    act(() => result.current.fit(noteAt(100, 100)));
    act(() => result.current.camera.set({ x: 33 }));
    const moved = result.current.camera.view;

    act(() => result.current.refit(noteAt(2000, 1500)));

    expect(result.current.camera.view).toEqual(moved);
  });
});
