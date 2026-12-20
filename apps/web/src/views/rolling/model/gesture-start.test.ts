import { describe, expect, it } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';

import { startGesture } from './gesture-start';
import type { PaperState } from './use-paper-state';

function start(mine: boolean, owner: boolean, handle?: string) {
  const node = document.createElement('button');
  node.dataset.id = 'note';
  const target = document.createElement('span');
  if (handle) target.dataset.handle = handle;
  node.append(target);
  const note = { id: 'note', author: '가람', authorUserSeq: 7, mine, x: 1, y: 2 } as RollingNote;
  const state = {
    notes: [note],
    selected: 'note',
    userName: '가람',
    access: { mine: owner },
  } as unknown as PaperState;
  return startGesture(target, { clientX: 0, clientY: 0 }, state, { x: 0, y: 0, scale: 1 }).type;
}

describe('startGesture', () => {
  it('본인 포스트잇은 옮기고 크기를 변경할 수 있다', () => {
    expect(start(true, false)).toBe('drag');
    expect(start(true, false, 'resize')).toBe('resize');
  });

  it('나와 이름이 같은 다른 작성자의 포스트잇은 옮기거나 크기를 변경할 수 없다', () => {
    expect(start(false, false)).toBe('pan');
    expect(start(false, false, 'resize')).toBe('pan');
  });

  it('주인은 다른 작성자의 포스트잇을 옮길 수 있지만 크기는 변경할 수 없다', () => {
    expect(start(false, true)).toBe('drag');
    expect(start(false, true, 'resize')).toBe('drag');
  });
});
