import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type Dialogs, useDialogs } from '../../model/use-dialogs';
import { PaperReissueDialog } from './paper-reissue-dialog';

const rolling = {
  dialogs: {} as Dialogs,
  shareLink: { reissue: vi.fn() },
  state: { access: { group: null } },
};
vi.mock('../../model/rolling-context', () => ({ useRollingContext: () => rolling }));

function setup() {
  const { result } = renderHook(() => useDialogs());
  act(() => result.current.openDialog('reissue'));
  rolling.dialogs = result.current;
  const view = render(<PaperReissueDialog />);
  const sync = () => {
    rolling.dialogs = result.current;
    view.rerender(<PaperReissueDialog />);
  };
  return { result, sync };
}

describe('PaperReissueDialog', () => {
  beforeEach(() => {
    rolling.shareLink.reissue.mockClear();
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });
  afterEach(cleanup);

  it('재발급을 확인하면 요청하고 설정 화면으로 돌아간다', () => {
    const { result, sync } = setup();

    fireEvent.click(screen.getByText('재발급'));
    act(sync);

    expect(rolling.shareLink.reissue).toHaveBeenCalledOnce();
    expect(result.current.dialog).toBe('background');
  });

  it('뒤로 가기로 창이 닫히면 설정 화면을 다시 열지 않는다', () => {
    const { result, sync } = setup();

    act(() => result.current.closeDialog('reissue'));
    act(sync);

    expect(result.current.dialog).toBeNull();
  });
});
