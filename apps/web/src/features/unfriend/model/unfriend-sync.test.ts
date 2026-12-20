import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type Friend, readFriends, saveFriends, syncFriends } from '@/entities/friend';
import { http } from '@/shared/api/api-client';

import { useUnfriend } from './use-unfriend';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));

type ShowArgs = [string, string, () => void, () => void];

const friend = (id: string): Friend => ({ id, name: `친구${id}`, uid: id, tone: 1, sub: '' });
const ids = () => readFriends().friends.map((item) => item.id);
const SERVER = ['1', '2'].map((id) => ({
  friendSeq: Number(id),
  userSeq: Number(id),
  nickname: id,
}));

let server = SERVER;
let gate: Promise<void> | null = null;

function unfriend(id: string) {
  const { result } = renderHook(() => useUnfriend());
  act(() => result.current(friend(id)));
  const [, , undo, expire] = show.mock.calls.at(-1) as ShowArgs;
  return { undo, expire };
}

describe('친구 해제를 되돌릴 수 있는 동안의 동기화', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    show.mockReset();
    localStorage.clear();
    server = SERVER;
    gate = null;
    saveFriends({ friends: [friend('1'), friend('2')], sent: [], requests: [], invite: '' });
    vi.spyOn(http, 'get').mockImplementation(((path: string) => {
      const data = path === '/api/friends' ? server : [];
      const waiting = gate;
      return { json: async () => (await waiting, { data }) };
    }) as unknown as typeof http.get);
  });

  it('동기화해도 해제한 친구가 다시 나타나지 않고 되돌리면 복원한다', async () => {
    const { undo } = unfriend('1');

    await syncFriends(3);
    expect(ids()).toEqual(['2']);

    undo();
    expect(ids()).toEqual(['1', '2']);
    await syncFriends(3);
    expect(ids()).toEqual(['1', '2']);
  });

  it('동기화하는 동안 되돌리면 동기화가 끝나도 친구를 유지한다', async () => {
    const { undo } = unfriend('1');
    let open: () => void = () => undefined;
    gate = new Promise((resolve) => (open = resolve));
    const syncing = syncFriends(3);

    undo();
    open();
    await syncing;

    expect(ids()).toEqual(['1', '2']);
  });

  it('해제 요청이 끝나기 전에 조회한 목록으로 해제한 친구를 되살리지 않는다', async () => {
    const { expire } = unfriend('1');
    vi.spyOn(http, 'delete').mockResolvedValue(new Response() as never);
    let open: () => void = () => undefined;
    gate = new Promise((resolve) => (open = resolve));
    const syncing = syncFriends(3);

    expire();
    await vi.waitFor(() => expect(http.delete).toHaveBeenCalled());
    await Promise.resolve();
    open();
    await syncing;

    expect(ids()).toEqual(['2']);
  });

  it('해제가 끝난 뒤 다시 친구가 되면 동기화한 목록에 표시한다', async () => {
    const { expire } = unfriend('1');
    vi.spyOn(http, 'delete').mockResolvedValue(new Response() as never);
    expire();
    await vi.waitFor(() => expect(http.delete).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1);

    await syncFriends(3);

    expect(ids()).toEqual(['1', '2']);
  });
});
