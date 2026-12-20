import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { clearAll, withdrawUser } from '@/entities/user';

import { useLeaveAccount } from './use-leave-account';

const show = vi.fn();
const push = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/entities/user', () => ({
  clearAll: vi.fn(),
  readUserSeq: () => 1,
  withdrawUser: vi.fn(),
}));

describe('useLeaveAccount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('탈퇴에 성공하면 저장된 정보를 지우고 홈으로 이동한다', async () => {
    vi.mocked(withdrawUser).mockResolvedValue();
    const { result } = renderHook(() => useLeaveAccount());

    result.current();

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(clearAll).toHaveBeenCalledWith(1);
  });

  it('탈퇴에 실패하면 정보를 지우지 않고 오류를 알린다', async () => {
    vi.mocked(withdrawUser).mockRejectedValue(new Error('실패'));
    const { result } = renderHook(() => useLeaveAccount());

    result.current();

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(clearAll).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});
