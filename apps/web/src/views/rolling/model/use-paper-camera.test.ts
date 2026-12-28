import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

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

  describe('페이퍼를 열 때', () => {
    const openCamera = (width: number, height: number) => {
      const { result } = renderHook(() => usePaperCamera());
      const viewport = document.createElement('div');
      viewport.getBoundingClientRect = () => new DOMRect(0, 0, width, height);
      result.current.camera.attach(viewport, document.createElement('div'));
      return result;
    };
    const shownCenter = ({ camera }: ReturnType<typeof usePaperCamera>) => {
      const rect = camera.rect();
      return camera.toPaper(rect.width / 2, rect.height / 2);
    };
    const expectPaperCenter = (api: ReturnType<typeof usePaperCamera>) => {
      const center = shownCenter(api);
      expect(center.x).toBeCloseTo(PAPER_SIZE.width / 2);
      expect(center.y).toBeCloseTo(PAPER_SIZE.height / 2);
    };
    const middle = [...noteAt(9700, 6900), ...noteAt(10100, 6900)];
    const corner = noteAt(100, 100);

    it.each([
      [1280, 720],
      [375, 667],
      [390, 844],
      [430, 932],
    ])('포스트잇 위치와 상관없이 종이 중앙에서 100% 배율로 시작한다 (%i×%i)', (width, height) => {
      const result = openCamera(width, height);

      for (const notes of [[], middle, corner, [...middle, ...corner]]) {
        act(() => result.current.start(notes));

        expectPaperCenter(result.current);
        expect(result.current.camera.view.scale).toBe(1);
      }
    });

    it('중앙 주변에 포스트잇이 없어도 종이 중앙에서 시작한다', () => {
      const result = openCamera(1280, 720);

      act(() => result.current.start(corner));

      expectPaperCenter(result.current);
      expect(result.current.camera.view.scale).toBe(1);
    });

    it('늦게 불러온 포스트잇이 추가되어도 종이 중앙과 배율을 유지한다', () => {
      const result = openCamera(375, 667);
      act(() => result.current.start([]));

      act(() => result.current.refit(middle));
      act(() => result.current.refit([...middle, ...corner]));

      expectPaperCenter(result.current);
      expect(result.current.camera.view.scale).toBe(1);
    });

    it('화면에 맞추기는 구석의 포스트잇까지 모두 보여 준다', () => {
      const result = openCamera(1280, 720);

      act(() => result.current.fit([...middle, ...corner]));

      const { x, y, scale } = result.current.camera.view;
      expect(100 * scale + x).toBeGreaterThanOrEqual(0);
      expect(100 * scale + y).toBeGreaterThanOrEqual(0);
      expect(10320 * scale + x).toBeLessThanOrEqual(1280);
    });

    it('좁은 화면에 모두 담기지 않으면 화면에 맞추기도 종이 중앙으로 이동한다', () => {
      const result = openCamera(430, 932);

      act(() => result.current.fit([...middle, ...corner]));

      expectPaperCenter(result.current);
    });

    it.each(['fit'] as const)(
      '가로 화면에 양 끝 포스트잇이 모두 담기지 않으면 중앙에 가까운 포스트잇을 보여 준다 (%s)',
      (action) => {
        const result = openCamera(667, 375);

        act(() => result.current[action]([...corner, ...noteAt(19500, 13500)]));

        expect(shownCenter(result.current).x).toBeCloseTo(19610);
      },
    );

    it.each(['fit'] as const)(
      '좁은 화면에서 여러 구석에만 포스트잇이 있으면 중앙에 가까운 포스트잇을 보여 준다 (%s)',
      (action) => {
        const result = openCamera(375, 667);

        act(() => result.current[action]([...corner, ...noteAt(15000, 10000)]));

        expect(shownCenter(result.current).x).toBeCloseTo(15110);
        expect(shownCenter(result.current).y).toBeCloseTo(10100);
      },
    );

    it('구석에만 포스트잇이 있어도 페이퍼를 열면 종이 중앙에서 시작한다', () => {
      const result = openCamera(375, 667);

      act(() => result.current.start([...corner, ...noteAt(15000, 10000)]));

      expectPaperCenter(result.current);
    });
  });
});
