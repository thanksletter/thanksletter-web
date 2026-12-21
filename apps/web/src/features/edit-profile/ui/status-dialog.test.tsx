import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StatusDialog } from './status-dialog';

describe('StatusDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
  });

  it('창을 연 뒤 상태 메시지가 도착하면 입력을 고치지 않았을 때 그 값으로 저장한다', () => {
    const onSave = vi.fn(() => Promise.resolve(true));
    const props = { open: true, onSave, onClose: vi.fn() };
    const { rerender } = render(<StatusDialog {...props} initial="" />);

    rerender(<StatusDialog {...props} initial="서버 상태" />);
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(onSave).toHaveBeenCalledWith('서버 상태');
  });
});
