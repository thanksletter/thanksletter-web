import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SharePrompt } from '../../model/paper-guide';
import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { SharePromptDialog } from './share-prompt-dialog';

function renderWith(sharePrompt: SharePrompt | null) {
  const copy = vi.fn();
  const closeSharePrompt = vi.fn();
  const value = {
    state: { sharePrompt },
    sharePrompt: { copy, bindField: vi.fn() },
    closeSharePrompt,
  } as unknown as Rolling;
  render(
    <RollingContext.Provider value={value}>
      <SharePromptDialog />
    </RollingContext.Provider>,
  );
  return { copy, closeSharePrompt };
}

describe('SharePromptDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
  });
  afterEach(cleanup);

  it('다른 사람의 롤링 페이퍼에 쓴 뒤에는 내 롤링 페이퍼 공유를 권한다', () => {
    renderWith({ kind: 'mine' });

    expect(screen.getByText('내 롤링 페이퍼도 공유해 보세요')).toBeTruthy();
  });

  it('함께 쓰는 롤링 페이퍼에 쓴 뒤에는 더 초대해 보라고 권한다', () => {
    renderWith({ kind: 'group', shareToken: 'share-token' });

    expect(screen.getByText('함께 쓸 사람을 더 초대해 보세요')).toBeTruthy();
  });

  it('링크 복사를 누르면 링크를 복사하고 안내를 닫는다', () => {
    const { copy, closeSharePrompt } = renderWith({ kind: 'mine' });

    fireEvent.click(screen.getByRole('button', { name: '링크 복사' }));

    expect(copy).toHaveBeenCalledOnce();
    expect(closeSharePrompt).toHaveBeenCalledOnce();
  });

  it('다음에를 누르면 복사하지 않고 안내를 닫는다', () => {
    const { copy, closeSharePrompt } = renderWith({ kind: 'mine' });

    fireEvent.click(screen.getByRole('button', { name: '다음에' }));

    expect(copy).not.toHaveBeenCalled();
    expect(closeSharePrompt).toHaveBeenCalledOnce();
  });

  it('권할 내용이 없으면 안내를 띄우지 않는다', () => {
    renderWith(null);

    expect(document.querySelector('dialog')?.open).not.toBe(true);
  });
});
