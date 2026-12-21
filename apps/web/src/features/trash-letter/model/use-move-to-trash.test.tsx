import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { removeReceivedNotes, removeSentNotes, restoreTrashNotes } from '@/entities/letter';

import { useMoveToTrash } from './use-move-to-trash';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));

vi.mock('@thanksletter/api', () => ({ readErrorMessage: (error: Error) => error.message }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/letter', () => ({
  refreshNoteBoxes: (client: QueryClient, userId: string, boxes: string[]) =>
    Promise.all(boxes.map((box) => client.invalidateQueries({ queryKey: ['notes', userId, box] }))),
  noteSeqOf: Number,
  noteKeys: {
    box: (userId: string, box: string) => ['notes', userId, box],
    drafts: (userId: string) => ['notes', userId, 'drafts'],
  },
  removeReceivedNotes: vi.fn(),
  removeSentNotes: vi.fn(),
  restoreTrashNotes: vi.fn(),
}));

function setup(box?: 'received' | 'sent') {
  const onChange = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useMoveToTrash(onChange, box), { wrapper });
  return { move: result.current, onChange };
}

type ShowArgs = [string, string, () => void];

describe('useMoveToTrash', () => {
  beforeEach(() => vi.clearAllMocks());

  it('받은 쪽지를 서버에서 삭제하고 되돌리기 알림을 띄운다', async () => {
    const { move, onChange } = setup();
    const onMoved = vi.fn();

    await move('12', onMoved);

    expect(removeReceivedNotes).toHaveBeenCalledWith([12]);
    expect(onChange).toHaveBeenCalled();
    expect(onMoved).toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalledTimes(1);
  });

  it('보낸 쪽지는 보낸 쪽지 삭제로 요청한다', async () => {
    const { move } = setup('sent');
    await move('12');
    expect(removeSentNotes).toHaveBeenCalledWith([12]);
    expect(removeReceivedNotes).not.toHaveBeenCalled();
  });

  it('삭제가 실패하면 오류만 알리고 화면을 바꾸지 않는다', async () => {
    vi.mocked(removeReceivedNotes).mockRejectedValueOnce(new Error('실패'));
    const { move, onChange } = setup();
    const onMoved = vi.fn();

    await move('12', onMoved);

    expect(toast.show).toHaveBeenCalledWith('실패');
    expect(onChange).not.toHaveBeenCalled();
    expect(onMoved).not.toHaveBeenCalled();
  });

  it('되돌리기를 누르면 서버에서 쪽지를 복원한다', async () => {
    const { move } = setup();
    await move('12');
    const [, , undo] = toast.show.mock.calls[0] as ShowArgs;

    undo();

    await vi.waitFor(() => expect(restoreTrashNotes).toHaveBeenCalledWith([12]));
  });
});
