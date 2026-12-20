import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { LeavePage } from './leave-page';

vi.mock('@/widgets/app-shell', () => ({
  AppShell: ({ children }: { children: ReactNode }) => <main>{children}</main>,
  Topbar: () => null,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show: vi.fn(), hide: vi.fn() }) }));

describe('탈퇴 안내', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
  });
  afterEach(cleanup);

  it('보낸 편지와 링크, 롤링 페이퍼가 탈퇴 후에도 남는 기간을 안내한다', () => {
    render(<LeavePage />);

    expect(screen.getByText(/보낸 편지는 .*보낸 날부터 3년/)).toBeInTheDocument();
    expect(screen.getByText(/편지 링크는 보낸 날부터 30일/)).toBeInTheDocument();
    expect(screen.getByText(/롤링 페이퍼와 포스트잇은 탈퇴해도 .*남아요/)).toBeInTheDocument();
    expect(screen.queryByText(/더 이상 열리지 않아요/)).not.toBeInTheDocument();
  });

  it('탈퇴 확인 창에서 편지가 모두 삭제된다고 안내하지 않는다', () => {
    render(<LeavePage />);
    fireEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('보낸 편지와 롤링 페이퍼는 남아 있어요');
    expect(screen.queryByText(/편지가 모두 삭제/)).not.toBeInTheDocument();
  });
});
