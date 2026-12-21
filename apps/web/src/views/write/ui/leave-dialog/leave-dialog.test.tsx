import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { ComposerContext } from '../../model/composer-context';
import type { Composer } from '../../model/use-composer';
import { LeaveDialog } from './leave-dialog';

function cancelWhile(leaveSaving: boolean) {
  const composer = {
    leaveOpen: true,
    leaveSaving,
    leaveError: '',
    closeLeave: vi.fn(),
    leavePage: vi.fn(),
    saveAndLeave: vi.fn(),
  } as unknown as Composer;
  const { container } = render(
    <ComposerContext value={composer}>
      <LeaveDialog />
    </ComposerContext>,
  );
  const cancel = new Event('cancel', { cancelable: true });
  container.querySelector('dialog')?.dispatchEvent(cancel);
  return cancel.defaultPrevented;
}

describe('LeaveDialog', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
  });
  afterEach(cleanup);

  it('임시 저장 중에는 Esc 키로 닫지 않는다', () => {
    expect(cancelWhile(true)).toBe(true);
  });

  it('임시 저장 중이 아니면 Esc 키로 닫는다', () => {
    expect(cancelWhile(false)).toBe(false);
  });
});
