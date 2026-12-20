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

  it('포스트잇을 확대하거나 회전해도 전체가 화면 안에 들어온다', () => {
    const { result } = renderHook(() => usePaperCamera());
    const viewport = document.createElement('div');
    viewport.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
    const { camera } = result.current;
    camera.attach(viewport, document.createElement('div'));
    const note = { id: 'note000001', x: 1000, y: 1000, width: 560, height: 560, tilt: 45 };

    act(() => result.current.fit([note as RollingNote]));

    const { x, y, scale } = camera.view;
    const half = (560 * Math.SQRT2) / 2;
    expect((1280 - half) * scale + x).toBeGreaterThanOrEqual(0);
    expect((1280 - half) * scale + y).toBeGreaterThanOrEqual(0);
    expect((1280 + half) * scale + x).toBeLessThanOrEqual(800);
    expect((1280 + half) * scale + y).toBeLessThanOrEqual(600);
  });

  it('본문이 길어 늘어난 포스트잇도 전체가 화면 안에 들어온다', () => {
    const { result } = renderHook(() => usePaperCamera());
    const viewport = document.createElement('div');
    viewport.getBoundingClientRect = () => new DOMRect(0, 0, 800, 300);
    const sheet = document.createElement('div');
    const node = document.createElement('div');
    node.dataset.id = 'note000001';
    Object.defineProperty(node, 'offsetHeight', { value: 250 });
    sheet.append(node);
    act(() => {
      result.current.bindViewport(viewport);
      result.current.bindSheet(sheet);
    });
    result.current.camera.attach(viewport, sheet);
    const note = { id: 'note000001', x: 1000, y: 1000, width: 220, height: 140, tilt: 0 };

    act(() => result.current.fit([note as RollingNote]));

    const { y, scale } = result.current.camera.view;
    expect((1000 + 250) * scale + y).toBeLessThanOrEqual(300);
  });

  it('저장 높이보다 낮게 보이는 포스트잇은 보이는 높이로 화면을 맞춘다', () => {
    const { result } = renderHook(() => usePaperCamera());
    const viewport = document.createElement('div');
    viewport.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
    const sheet = document.createElement('div');
    const node = document.createElement('div');
    node.dataset.id = 'note000001';
    Object.defineProperty(node, 'offsetHeight', { value: 60 });
    sheet.append(node);
    act(() => {
      result.current.bindViewport(viewport);
      result.current.bindSheet(sheet);
    });
    result.current.camera.attach(viewport, sheet);
    const note = { id: 'note000001', x: 1000, y: 1000, width: 220, height: 560, tilt: 90 };

    act(() => result.current.fit([note as RollingNote]));

    const { y, scale } = result.current.camera.view;
    expect((1030 - 110) * scale + y).toBeGreaterThanOrEqual(0);
  });
});
