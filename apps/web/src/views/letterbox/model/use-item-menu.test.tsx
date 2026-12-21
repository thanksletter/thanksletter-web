import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Letter } from '@/entities/letter';
import { markLetterRead, markLetterUnread } from '@/features/read-letter';

import { useItemMenu } from './use-item-menu';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));
const moves = vi.hoisted(() => ({ received: vi.fn(), sent: vi.fn() }));

vi.mock('@thanksletter/api', () => ({ readErrorMessage: (error: Error) => error.message }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/friend', () => ({ block: vi.fn(), blockUser: vi.fn() }));
vi.mock('@/entities/letter', () => ({
  noteKeys: { box: (userId: string, box: string) => ['notes', userId, box] },
  refreshNoteBoxes: () => Promise.resolve(),
}));
vi.mock('@/features/read-letter', () => ({ markLetterRead: vi.fn(), markLetterUnread: vi.fn() }));
vi.mock('@/features/trash-letter', () => ({
  useMoveToTrash: (_onChange: () => void, box: 'received' | 'sent' = 'received') => moves[box],
}));

const letter: Letter = {
  code: '12',
  from: { name: '민서', uid: '3' },
  to: { name: '지훈', uid: '4' },
  body: '고마워',
  date: '2026. 12. 20.',
};

function setup() {
  const refresh = vi.fn();
  const closeDetailOf = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () => useItemMenu({ refresh, closeDetailOf, closeDetailFrom: vi.fn() }),
    { wrapper },
  );
  return { result, closeDetailOf };
}

describe('useItemMenu', () => {
  beforeEach(() => vi.clearAllMocks());

  it('보낸 편지를 휴지통으로 보내면 보낸 편지 삭제로 처리하고 열린 상세를 닫는다', async () => {
    const { result, closeDetailOf } = setup();

    act(() => result.current.choose('removeSent', letter));
    act(() => result.current.confirm());

    await waitFor(() => expect(moves.sent).toHaveBeenCalledTimes(1));
    const [code, onMoved] = moves.sent.mock.calls[0] as [string, () => void];
    onMoved();
    expect(code).toBe('12');
    expect(moves.received).not.toHaveBeenCalled();
    expect(closeDetailOf).toHaveBeenCalledWith('sent', ['12']);
  });

  it('읽음 처리하면 읽음 처리 API를 호출하고 알린다', async () => {
    const { result } = setup();

    act(() => result.current.choose('read', letter));
    act(() => result.current.confirm());

    await waitFor(() => expect(toast.show).toHaveBeenCalledWith('편지를 읽음으로 표시했어요.'));
    expect(markLetterRead).toHaveBeenCalledWith('12');
  });

  it('안 읽음 처리하면 안 읽음 처리 API를 호출하고 알린다', async () => {
    const { result } = setup();

    act(() => result.current.choose('unread', letter));
    act(() => result.current.confirm());

    await waitFor(() => expect(toast.show).toHaveBeenCalledWith('편지를 안 읽음으로 표시했어요.'));
    expect(markLetterUnread).toHaveBeenCalledWith('12');
  });
});
