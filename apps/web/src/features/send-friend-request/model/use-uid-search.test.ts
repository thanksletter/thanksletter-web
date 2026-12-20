import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as friend from '@/entities/friend';
import { findUserByUid, sendFriendRequest, syncFriends } from '@/entities/friend';

import { useUidSearch } from './use-uid-search';

vi.mock('@/entities/friend', async (importOriginal) => ({
  ...(await importOriginal<typeof friend>()),
  findUserByUid: vi.fn(),
  sendFriendRequest: vi.fn(),
  syncFriends: vi.fn(() => Promise.resolve([])),
}));

const search = (myUid?: string) => renderHook(() => useUidSearch(myUid)).result;

describe('useUidSearch', () => {
  beforeEach(() => vi.clearAllMocks());

  it('6자리 숫자·알파벳만 찾을 수 있다.', () => {
    const result = search();
    act(() => result.current.setValue('ab12'));
    expect(result.current.valid).toBe(false);
    act(() => result.current.setValue('#ab12cd'));
    expect(result.current.valid).toBe(true);
  });

  it('내 UID를 찾으면 안내하고 서버에 묻지 않는다.', () => {
    const result = search('AB12CD');
    act(() => result.current.setValue('ab12cd'));
    act(() => result.current.submit());
    expect(result.current.result[0]).toBe('내 UID예요');
    expect(findUserByUid).not.toHaveBeenCalled();
  });

  it('UID에 해당하는 사람이 없으면 없는 UID라고 안내한다.', async () => {
    vi.mocked(findUserByUid).mockResolvedValue(null);
    const result = search();
    act(() => result.current.setValue('AB12CD'));
    act(() => result.current.submit());
    await act(() => Promise.resolve());
    expect(result.current.resultOpen).toBe(true);
    expect(result.current.result[0]).toBe('존재하지 않는 UID예요');
  });

  it('찾은 사람에게 친구 요청을 보낸다.', async () => {
    vi.mocked(findUserByUid).mockResolvedValue({ userSeq: '7', name: '민서' });
    vi.mocked(sendFriendRequest).mockResolvedValue('REQUESTED');
    const result = search();
    act(() => result.current.setValue('AB12CD'));
    act(() => result.current.submit());
    await act(() => Promise.resolve());
    expect(result.current.confirmOpen).toBe(true);
    act(() => result.current.confirm());
    await act(() => Promise.resolve());
    expect(sendFriendRequest).toHaveBeenCalledWith('7');
    expect(result.current.result[0]).toBe('친구 요청을 보냈어요');
  });

  it('상대의 요청이 이미 있어 친구가 되면 친구 목록을 갱신하고 안내한다.', async () => {
    vi.mocked(findUserByUid).mockResolvedValue({ userSeq: '7', name: '민서' });
    vi.mocked(sendFriendRequest).mockResolvedValue('FRIEND');
    const result = search();
    act(() => result.current.setValue('AB12CD'));
    await act(async () => {
      result.current.submit();
      await Promise.resolve();
    });
    await act(async () => {
      result.current.confirm();
      await Promise.resolve();
    });
    await vi.waitFor(() => expect(result.current.result[0]).toBe('친구가 되었어요'));
    expect(syncFriends).toHaveBeenCalledTimes(1);
  });
});
