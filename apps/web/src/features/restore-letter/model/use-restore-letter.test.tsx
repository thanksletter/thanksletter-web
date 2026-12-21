import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type * as ApiModule from '@thanksletter/api';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as LetterModule from '@/entities/letter';
import { noteKeys, restoreTrashNotes } from '@/entities/letter';

import { useRestoreLetter } from './use-restore-letter';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));
const invalidate = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/api', async (importOriginal) => ({
  ...(await importOriginal<typeof ApiModule>()),
  readErrorMessage: (error: Error) => error.message,
}));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user' }));
vi.mock('@/entities/letter', async (importOriginal) => ({
  ...(await importOriginal<typeof LetterModule>()),
  restoreTrashNotes: vi.fn(),
}));

function setup(client = new QueryClient()) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useRestoreLetter(), { wrapper }).result.current;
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

describe('useRestoreLetter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('복원하면 서버에 요청하고 휴지통과 편지함 목록을 갱신한다', async () => {
    const client = new QueryClient();
    client.invalidateQueries = invalidate;
    await setup(client)('5');

    expect(restoreTrashNotes).toHaveBeenCalledWith([5]);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'trash'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'received'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', 'user', 'sent'] });
  });

  it('복원이 실패하면 오류를 알리고 목록을 갱신하지 않는다', async () => {
    vi.mocked(restoreTrashNotes).mockRejectedValueOnce(new Error('실패'));
    const client = new QueryClient();
    client.invalidateQueries = invalidate;

    await setup(client)('5');

    expect(toast.show).toHaveBeenCalledWith('실패');
    expect(invalidate).not.toHaveBeenCalled();
  });

  it('복원하면 진행 중인 받은 편지와 보낸 편지 검색을 취소하고 늦은 응답을 반영하지 않는다', async () => {
    const client = new QueryClient();
    const received = holdSearch(client, 'received');
    const sent = holdSearch(client, 'sent');

    await setup(client)('5');
    received.finish();
    sent.finish();
    await Promise.resolve();

    expect(received.aborted()).toBe(true);
    expect(sent.aborted()).toBe(true);
    expect(received.data()).toBeUndefined();
    expect(sent.data()).toBeUndefined();
  });
});
