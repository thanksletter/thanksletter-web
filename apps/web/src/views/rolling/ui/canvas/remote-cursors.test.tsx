import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { RemoteCursor } from '../../model/remote-cursors';
import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { RemoteCursors } from './remote-cursors';

const CURSOR: RemoteCursor = {
  userSeq: 7,
  name: '서연',
  shape: 'heart',
  tone: 7,
  x: 10,
  y: 20,
  seenAt: 0,
  movedAt: 0,
};

function renderWith(cursors: RemoteCursor[]) {
  const value = {
    paperCursors: { cursors: new Map(cursors.map((cursor) => [cursor.userSeq, cursor])) },
  } as unknown as Rolling;
  return render(
    <RollingContext.Provider value={value}>
      <RemoteCursors />
    </RollingContext.Provider>,
  );
}

describe('RemoteCursors', () => {
  it('다른 멤버의 닉네임을 고른 색과 위치로 표시한다', () => {
    renderWith([CURSOR]);

    const cursor = screen.getByText('서연').parentElement;
    expect(cursor?.getAttribute('data-tone')).toBe('7');
    expect(cursor?.style.getPropertyValue('--cursor-x')).toBe('10px');
    expect(cursor?.style.getPropertyValue('--cursor-y')).toBe('20px');
  });

  it('도화지를 벗어난 멤버의 커서는 그리지 않는다', () => {
    const { container } = renderWith([{ ...CURSOR, x: null, y: null }]);

    expect(container.childElementCount).toBe(0);
  });

  it('커서가 없으면 아무것도 그리지 않는다', () => {
    const { container } = renderWith([]);

    expect(container.childElementCount).toBe(0);
  });
});
