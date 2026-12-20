import { act, renderHook } from '@testing-library/react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';

import { placeNode } from './note-placement';
import { usePointerGestures } from './use-pointer-gestures';

const mutate = vi.hoisted(() => vi.fn());
vi.mock('@/features/edit-note', () => ({ usePlaceNote: () => ({ mutate }) }));

const NOTE = { id: 'note', mine: true, x: 10, y: 20, tilt: 2, width: 220, height: 140 };

function setup(selected: string | null = null) {
  const node = document.createElement('div');
  node.setAttribute('data-id', NOTE.id);
  placeNode(node, NOTE);
  const handle = (kind: string) => {
    const target = document.createElement('span');
    target.setAttribute('data-handle', kind);
    node.append(target);
    return target;
  };
  const notes = [NOTE as RollingNote];
  const deps = {
    camera: { view: { x: 0, y: 0, scale: 1 }, set: vi.fn(), zoomAt: vi.fn() },
    state: { notes, paper: notes, owner: 'paper', selected, access: { mine: false } },
    actions: { tap: vi.fn() },
    notify: vi.fn(),
  } as unknown as Parameters<typeof usePointerGestures>[0];
  const { result } = renderHook(() => usePointerGestures(deps));
  const at = (pointerId: number, clientX: number, target: Element = node) =>
    ({
      target,
      currentTarget: node,
      pointerId,
      clientX,
      clientY: 100,
    }) as unknown as ReactPointerEvent<HTMLDivElement>;
  return { node, handle, at, gestures: result.current };
}

describe('usePointerGestures', () => {
  beforeEach(() => mutate.mockClear());

  it('한 손가락으로 끌어 옮기면 옮긴 위치를 저장한다', () => {
    const { node, at, gestures } = setup();

    act(() => {
      gestures.onPointerDown(at(1, 100));
      gestures.onPointerMove(at(1, 200));
      gestures.onPointerUp(at(1, 200));
    });

    expect(node).not.toHaveAttribute('data-dragging');
    expect(mutate.mock.calls[0][0]).toMatchObject({ before: { x: 10 }, note: { x: 110 } });
  });

  it('끄는 동안 두 번째 손가락이 닿으면 원래 위치로 되돌리고 저장하지 않는다', () => {
    const { node, at, gestures } = setup();

    act(() => {
      gestures.onPointerDown(at(1, 100));
      gestures.onPointerMove(at(1, 200));
    });
    expect(node.style.getPropertyValue('--note-x')).toBe('110px');
    act(() => gestures.onPointerDown(at(2, 300)));

    expect(node.style.getPropertyValue('--note-x')).toBe('10px');
    expect(node).not.toHaveAttribute('data-dragging');
    act(() => {
      gestures.onPointerUp(at(1, 200));
      gestures.onPointerUp(at(2, 300));
    });
    expect(mutate).not.toHaveBeenCalled();
  });

  it('크기를 조절하는 동안 두 번째 손가락이 닿으면 원래 크기로 되돌린다', () => {
    const { node, handle, at, gestures } = setup(NOTE.id);

    act(() => {
      gestures.onPointerDown(at(1, 100, handle('resize')));
      gestures.onPointerMove(at(1, 150));
    });
    expect(parseFloat(node.style.getPropertyValue('--note-w'))).toBeCloseTo(270, 0);
    act(() => gestures.onPointerDown(at(2, 300)));

    expect(node.style.getPropertyValue('--note-w')).toBe('220px');
  });
});
