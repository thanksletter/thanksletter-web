import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { PaperCoach } from './paper-coach';

function renderWith(coach: boolean) {
  const closeCoach = vi.fn();
  const value = { state: { coach }, closeCoach } as unknown as Rolling;
  const view = render(
    <RollingContext.Provider value={value}>
      <PaperCoach />
    </RollingContext.Provider>,
  );
  const overlay = view.container.querySelector('[data-ref="coach"]') as HTMLElement;
  return { closeCoach, overlay };
}

describe('PaperCoach', () => {
  afterEach(cleanup);

  it('두 번 눌러 포스트잇을 붙이는 방법을 안내한다', () => {
    const { overlay } = renderWith(true);

    expect(overlay.hidden).toBe(false);
    expect(screen.getByRole('dialog').textContent).toContain('포스트잇을 붙여 보세요');
    expect(screen.getByText('두 번 톡톡 눌러')).toBeTruthy();
    expect(screen.getByText('더블클릭해')).toBeTruthy();
  });

  it('안내를 보여 줄 때가 아니면 숨긴다', () => {
    const { overlay } = renderWith(false);

    expect(overlay.hidden).toBe(true);
  });

  it('알겠어요를 누르면 안내를 닫는다', () => {
    const { closeCoach } = renderWith(true);

    fireEvent.click(screen.getByRole('button', { name: '알겠어요' }));

    expect(closeCoach).toHaveBeenCalledOnce();
  });

  it('배경을 누르면 안내를 닫고 안내 문구를 누르면 닫지 않는다', () => {
    const { closeCoach, overlay } = renderWith(true);

    fireEvent.pointerUp(screen.getByRole('dialog'));
    expect(closeCoach).not.toHaveBeenCalled();

    fireEvent.pointerUp(overlay);
    expect(closeCoach).toHaveBeenCalledOnce();
  });
});
