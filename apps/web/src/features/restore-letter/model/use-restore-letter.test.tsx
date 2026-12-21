import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { restoreTrashNotes } from '@/entities/letter';

import { useRestoreLetter } from './use-restore-letter';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));
const invalidate = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/api', () => ({ readErrorMessage: (error: Error) => error.message }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/letter', () => ({
  refreshNoteBoxes: (client: QueryClient, userId: string, boxes: string[]) =>
    Promise.all(boxes.map((box) => client.invalidateQueries({ queryKey: ['notes', userId, box] }))),
  noteKeys: {
    box: (userId: string, box: string) => ['notes', userId, box],
    drafts: (userId: string) => ['notes', userId, 'drafts'],
  },
  noteSeqOf: Number,
  restoreTrashNotes: vi.fn(),
}));

function setup() {
  const client = new QueryClient();
  client.invalidateQueries = invalidate;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useRestoreLetter(), { wrapper }).result.current;
}

describe('useRestoreLetter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('복원하면 서버에 요청하고 휴지통과 편지함 목록을 갱신한다', async () => {
    await setup()('5');

    expect(restoreTrashNotes).toHaveBeenCalledWith([5]);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'trash'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'received'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'sent'] });
  });

  it('복원이 실패하면 오류를 알리고 목록을 갱신하지 않는다', async () => {
    vi.mocked(restoreTrashNotes).mockRejectedValueOnce(new Error('실패'));

    await setup()('5');

    expect(toast.show).toHaveBeenCalledWith('실패');
    expect(invalidate).not.toHaveBeenCalled();
  });
});
