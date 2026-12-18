import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  block,
  type BlockedPerson,
  blockUser,
  readBlocked,
  syncBlocked,
  unblock,
  unblockUser,
} from '@/entities/friend';

import { useBlocked } from './use-blocked';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({
  block: vi.fn(),
  blockUser: vi.fn(),
  readBlocked: vi.fn(),
  syncBlocked: vi.fn(),
  unblock: vi.fn(),
  unblockUser: vi.fn(),
}));

const PERSON: BlockedPerson = { id: '11', name: '가람', uid: '11', date: '' };

type ShowArgs = [string, string, () => void];

describe('useBlocked', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(readBlocked).mockReturnValue([PERSON]);
    vi.mocked(syncBlocked).mockResolvedValue([PERSON]);
    vi.mocked(unblock).mockReturnValue([]);
    vi.mocked(block).mockReturnValue([PERSON]);
  });

  it('차단을 해제하면 목록에서 빼고 되돌리기로 다시 차단한다', async () => {
    vi.mocked(unblockUser).mockResolvedValue();
    vi.mocked(blockUser).mockResolvedValue();
    const { result } = renderHook(() => useBlocked());

    act(() => result.current.release(PERSON));
    await waitFor(() => expect(result.current.items).toEqual([]));
    const [message, , undo] = show.mock.calls[0] as ShowArgs;
    expect(message).toBe('가람 님의 차단을 해제했어요.');
    act(() => undo());

    await waitFor(() => expect(result.current.items).toEqual([PERSON]));
    expect(blockUser).toHaveBeenCalledWith('11');
  });

  it('차단 해제가 실패하면 목록을 그대로 두고 오류를 알린다', async () => {
    vi.mocked(unblockUser).mockRejectedValue(new Error('실패'));
    const { result } = renderHook(() => useBlocked());

    act(() => result.current.release(PERSON));

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(unblock).not.toHaveBeenCalled();
    expect(result.current.items).toEqual([PERSON]);
  });
});
