import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type * as ApiModule from '@thanksletter/api';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as LetterModule from '@/entities/letter';
import {
  noteKeys,
  removeReceivedNotes,
  removeSentNotes,
  restoreTrashNotes,
} from '@/entities/letter';

import { useMoveToTrash } from './use-move-to-trash';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));

vi.mock('@thanksletter/api', async (importOriginal) => ({
  ...(await importOriginal<typeof ApiModule>()),
  readErrorMessage: (error: Error) => error.message,
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/letter', async (importOriginal) => ({
  ...(await importOriginal<typeof LetterModule>()),
  removeReceivedNotes: vi.fn(),
  removeSentNotes: vi.fn(),
  restoreTrashNotes: vi.fn(),
}));

function setup(box?: 'received' | 'sent', client = new QueryClient()) {
  const onChange = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useMoveToTrash(onChange, box), { wrapper });
  return { move: result.current, onChange };
}

function holdSearch(client: QueryClient, box: 'received' | 'sent') {
  const queryKey = [...noteKeys.box('user', box), 'search', '가람'];
  let signal: AbortSignal | undefined;
  let finish: (value: unknown) => void = () => undefined;
  void client
    .fetchQuery({
      queryKey,
      queryFn: (context) => {
        signal = context.signal;
        return new Promise((done) => {
          finish = done;
        });
      },
    })
    .catch(() => undefined);
  return {
    aborted: () => signal?.aborted,
    finish: () => finish(['차단 전 결과']),
    data: () => client.getQueryData(queryKey),
  };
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

  it.each([
    ['받은 편지', 'received'],
    ['보낸 편지', 'sent'],
  ] as const)(
    '%s 삭제를 되돌리면 진행 중인 검색을 취소하고 늦은 응답을 반영하지 않는다',
    async (_, box) => {
      const client = new QueryClient();
      const { move } = setup(box, client);
      await move('12');
      const search = holdSearch(client, box);
      const [, , undo] = toast.show.mock.calls[0] as ShowArgs;

      undo();
      await vi.waitFor(() => expect(toast.show).toHaveBeenCalledTimes(2));
      search.finish();
      await Promise.resolve();

      expect(search.aborted()).toBe(true);
      expect(search.data()).toBeUndefined();
    },
  );
});
