import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PaperBlockDialog } from './paper-block-dialog';

const access = { group: null as object | null, owner: true };
vi.mock('../../model/rolling-context', () => ({
  useRollingContext: () => ({
    state: { access },
    dialogs: { dialog: 'block', closeDialog: vi.fn() },
    actions: { detail: { author: '가람' }, confirmBlock: vi.fn() },
  }),
}));

describe('PaperBlockDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
  });
  afterEach(cleanup);

  it('나에게 받기에서는 포스트잇을 더 붙일 수 없다고 안내한다', () => {
    access.group = null;
    render(<PaperBlockDialog />);

    expect(screen.getByText(/앞으로 내 롤링 페이퍼에 붙일 수 없어요/)).toBeInTheDocument();
  });

  it('내가 만든 함께 쓰기에서는 포스트잇이 나에게만 보이지 않는다고 안내한다', () => {
    access.group = { id: 'paper00001' };
    render(<PaperBlockDialog />);

    expect(screen.getByText(/나에게만 보이지 않아요/)).toBeInTheDocument();
    expect(screen.queryByText(/붙일 수 없어요/)).not.toBeInTheDocument();
  });

  it('참여한 함께 쓰기에서는 포스트잇이 보이지 않는다고 안내하지 않는다', () => {
    access.group = { id: 'paper00001' };
    access.owner = false;
    render(<PaperBlockDialog />);

    expect(screen.getByText(/이 함께 쓰기에는 계속 포스트잇을 붙일 수 있어요/)).toBeInTheDocument();
    expect(screen.queryByText(/보이지 않아요/)).not.toBeInTheDocument();
  });
});
