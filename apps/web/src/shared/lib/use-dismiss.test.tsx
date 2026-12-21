import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDismiss } from './use-dismiss';

function Menu({ open, onDismiss }: { open: boolean; onDismiss: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useDismiss(open, rootRef, onDismiss);
  return (
    <div>
      <div ref={rootRef}>
        <span>메뉴 안</span>
      </div>
      <p>메뉴 바깥</p>
    </div>
  );
}

describe('useDismiss', () => {
  afterEach(cleanup);

  it('메뉴 바깥을 터치하면 메뉴를 닫는다.', () => {
    const onDismiss = vi.fn();
    render(<Menu open onDismiss={onDismiss} />);

    fireEvent.pointerDown(screen.getByText('메뉴 바깥'));

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('메뉴 안을 터치하면 메뉴를 닫지 않는다.', () => {
    const onDismiss = vi.fn();
    render(<Menu open onDismiss={onDismiss} />);

    fireEvent.pointerDown(screen.getByText('메뉴 안'));

    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('Escape 키를 누르면 메뉴를 닫는다.', () => {
    const onDismiss = vi.fn();
    render(<Menu open onDismiss={onDismiss} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('메뉴가 닫혀 있으면 바깥을 터치해도 다시 닫지 않는다.', () => {
    const onDismiss = vi.fn();
    render(<Menu open={false} onDismiss={onDismiss} />);

    fireEvent.pointerDown(screen.getByText('메뉴 바깥'));

    expect(onDismiss).not.toHaveBeenCalled();
  });
});
