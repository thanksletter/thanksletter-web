import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteTrashNotes, emptyTrashNotes } from '@/entities/letter';

import { PURGE_TEXT } from './purge-text';
import { usePurge } from './use-purge';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));

vi.mock('@thanksletter/api', () => ({ readErrorMessage: (error: Error) => error.message }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/letter', () => ({
  deleteTrashNotes: vi.fn(),
  emptyTrashNotes: vi.fn(),
  noteKeys: {
    box: (userId: string, box: string) => ['notes', userId, box],
    drafts: (userId: string) => ['notes', userId, 'drafts'],
  },
  noteSeqOf: Number,
}));

function setup() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePurge(), { wrapper }).result;
}

describe('usePurge', () => {
  beforeEach(() => vi.clearAllMocks());

  it('선택한 쪽지를 영구 삭제한다', async () => {
    const result = setup();

    act(() => result.current.openPurge('one', '7'));
    act(() => result.current.purge.onConfirm());

    await vi.waitFor(() => expect(deleteTrashNotes).toHaveBeenCalledWith([7]));
    expect(emptyTrashNotes).not.toHaveBeenCalled();
  });

  it('휴지통 비우기를 확인하면 전체 삭제를 요청한다', async () => {
    const result = setup();

    act(() => result.current.openPurge('all'));
    expect(result.current.purge.body).toBe(PURGE_TEXT.all[1]);
    expect(emptyTrashNotes).not.toHaveBeenCalled();
    act(() => result.current.purge.onConfirm());

    await vi.waitFor(() => expect(emptyTrashNotes).toHaveBeenCalled());
    expect(deleteTrashNotes).not.toHaveBeenCalled();
  });

  it('영구 삭제가 실패하면 오류를 알린다', async () => {
    vi.mocked(deleteTrashNotes).mockRejectedValueOnce(new Error('실패'));
    const result = setup();

    act(() => result.current.openPurge('one', '7'));
    act(() => result.current.purge.onConfirm());

    await vi.waitFor(() => expect(toast.show).toHaveBeenCalledWith('실패'));
  });
});
