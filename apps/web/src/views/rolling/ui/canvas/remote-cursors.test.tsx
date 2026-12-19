import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { RemoteCursors } from './remote-cursors';

const CURSOR = { userSeq: 7, name: '서연', x: 10, y: 20, seenAt: 0 };

function renderWith(cursors: Map<number, typeof CURSOR>) {
  const value = { paperCursors: { cursors } } as unknown as Rolling;
  return render(
    <RollingContext.Provider value={value}>
      <RemoteCursors />
    </RollingContext.Provider>,
  );
}

describe('RemoteCursors', () => {
  it('다른 멤버의 닉네임을 멤버 색과 위치로 표시한다', () => {
    renderWith(new Map([[7, CURSOR]]));

    const name = screen.getByText('서연');
    const cursor = name.parentElement;
    expect(cursor?.getAttribute('data-tone')).toBe('2');
    expect(cursor?.style.getPropertyValue('--cursor-x')).toBe('10px');
    expect(cursor?.style.getPropertyValue('--cursor-y')).toBe('20px');
  });

  it('커서가 없으면 아무것도 그리지 않는다', () => {
    const { container } = renderWith(new Map());

    expect(container.childElementCount).toBe(0);
  });
});
