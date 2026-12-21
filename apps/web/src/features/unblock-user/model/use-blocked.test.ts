import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  block,
  type BlockedPerson,
  blockUser,
  readBlocked,
  rememberFriend,
  syncBlocked,
  unblock,
  unblockUser,
} from '@/entities/friend';
import { noteKeys } from '@/entities/letter';
import { readUserId, saveUser } from '@/entities/user';

import { useBlocked } from './use-blocked';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/friend', () => ({
  block: vi.fn(),
  blockUser: vi.fn(),
  readBlocked: vi.fn(),
  rememberFriend: vi.fn(),
  syncBlocked: vi.fn(),
  unblock: vi.fn(),
  unblockUser: vi.fn(),
}));

const PERSON: BlockedPerson = { id: '11', name: '가람', uid: '11', date: '' };

type ShowArgs = [string, string, () => void];

function setup() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
  return { client, ...renderHook(() => useBlocked(), { wrapper }) };
}

describe('useBlocked', () => {
  beforeEach(() => {
    saveUser('지민', 3);
    vi.clearAllMocks();
    vi.mocked(readBlocked).mockReturnValue([PERSON]);
    vi.mocked(syncBlocked).mockResolvedValue([PERSON]);
    vi.mocked(unblock).mockReturnValue([]);
    vi.mocked(block).mockReturnValue([PERSON]);
  });

  it('차단을 해제하면 목록에서 빼고 되돌리기로 다시 차단한다', async () => {
    vi.mocked(unblockUser).mockResolvedValue();
    vi.mocked(blockUser).mockResolvedValue();
    const { result } = setup();

    act(() => result.current.release(PERSON));
    await waitFor(() => expect(result.current.items).toEqual([]));
    const [message, , undo] = show.mock.calls[0] as ShowArgs;
    expect(message).toBe('가람 님의 차단을 해제했어요.');
    expect(rememberFriend).toHaveBeenCalledWith(3, '11');
    act(() => undo());

    await waitFor(() => expect(result.current.items).toEqual([PERSON]));
    expect(blockUser).toHaveBeenCalledWith('11');
  });

  it('차단 해제가 실패하면 목록을 그대로 두고 오류를 알린다', async () => {
    vi.mocked(unblockUser).mockRejectedValue(new Error('실패'));
    const { result } = setup();

    act(() => result.current.release(PERSON));

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(unblock).not.toHaveBeenCalled();
    expect(result.current.items).toEqual([PERSON]);
  });

  it('차단을 해제하면 편지함을 다시 조회하게 한다', async () => {
    vi.mocked(unblockUser).mockResolvedValue();
    const { client, result } = setup();
    const boxKey = noteKeys.box(readUserId(), 'received');
    client.setQueryData(boxKey, []);

    act(() => result.current.release(PERSON));

    await waitFor(() => expect(client.getQueryState(boxKey)?.isInvalidated).toBe(true));
  });

  it('차단 해제를 되돌리면 진행 중인 검색을 취소하고 늦은 응답을 반영하지 않는다', async () => {
    vi.mocked(unblockUser).mockResolvedValue();
    vi.mocked(blockUser).mockResolvedValue();
    const { client, result } = setup();
    act(() => result.current.release(PERSON));
    await waitFor(() => expect(show).toHaveBeenCalled());
    const queryKey = [...noteKeys.box(readUserId(), 'received'), 'search', '가람'];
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
    const [, , undo] = show.mock.calls[0] as ShowArgs;

    act(() => undo());
    await waitFor(() => expect(result.current.items).toEqual([PERSON]));
    finish(['차단 전 결과']);
    await Promise.resolve();

    expect(signal?.aborted).toBe(true);
    expect(client.getQueryData(queryKey)).toBeUndefined();
  });
});
