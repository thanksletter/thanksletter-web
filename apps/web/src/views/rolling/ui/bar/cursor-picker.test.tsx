import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CursorPicker } from './cursor-picker';

vi.mock('../../model/rolling-context', () => ({
  useRollingContext: () => ({
    ready: true,
    state: { userName: '민준' },
    paperCursors: { live: true, style: { shape: 'arrow', tone: 1 }, setStyle: vi.fn() },
  }),
}));

describe('CursorPicker', () => {
  it('Esc를 누르면 커서 창만 닫고 다른 단축키로 전달하지 않는다', () => {
    const paperKeys = vi.fn();
    document.addEventListener('keydown', paperKeys);
    render(<CursorPicker />);
    const button = screen.getByRole('button', { name: '내 커서 모양과 색' });
    fireEvent.click(button);

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
    expect(paperKeys).not.toHaveBeenCalled();
    document.removeEventListener('keydown', paperKeys);
  });

  it('창이 닫혀 있으면 Esc를 다른 단축키로 전달한다', () => {
    const paperKeys = vi.fn();
    document.addEventListener('keydown', paperKeys);
    render(<CursorPicker />);

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(paperKeys).toHaveBeenCalledOnce();
    document.removeEventListener('keydown', paperKeys);
  });
});
