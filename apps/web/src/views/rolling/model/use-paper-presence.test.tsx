import { QueryClient, QueryClientProvider, queryOptions } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { RemoteCursor } from './remote-cursors';

type PaperMember = { userSeq: number; nickname: string; owner: boolean };
import { usePaperPresence } from './use-paper-presence';

const fetchMembers = vi.hoisted(() => vi.fn<(paperId: string) => Promise<PaperMember[]>>());

vi.mock('@/entities/rolling-paper', () => ({
  paperMembersQuery: (paperId: string) =>
    queryOptions({ queryKey: ['members', paperId], queryFn: () => fetchMembers(paperId) }),
}));

vi.mock('@/entities/user', () => ({ readUserSeq: () => 1 }));

const OWNER = { userSeq: 1, nickname: '민준', owner: true };
const NEWCOMER = { userSeq: 9, nickname: '준호', owner: false };

const cursorOf = (userSeq: number): RemoteCursor => ({
  userSeq,
  name: '준호',
  shape: 'arrow',
  tone: 3,
  x: null,
  y: null,
  seenAt: 0,
  movedAt: 0,
});

function setup(cursors: Map<number, RemoteCursor>) {
  return setupWith({ current: cursors });
}

function setupWith(cursors: { current: Map<number, RemoteCursor> }, group = true, live = true) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const deps = {
    state: {
      access: { group: group ? { id: 'rp1', owner: '1', members: [] } : null },
      stored: { paperId: 'rp1' },
      userName: '민준',
    },
  } as unknown as Omit<Parameters<typeof usePaperPresence>[0], 'paperCursors'>;
  const paperCursors = () =>
    ({
      cursors: cursors.current,
      style: { shape: 'arrow', tone: 1 },
      live,
    }) as unknown as Parameters<typeof usePaperPresence>[0]['paperCursors'];
  return renderHook(() => usePaperPresence({ ...deps, paperCursors: paperCursors() }), { wrapper });
}

describe('usePaperPresence', () => {
  it('멤버 목록에 없는 사람이 접속하면 멤버 목록을 한 번 다시 조회한다', async () => {
    fetchMembers.mockResolvedValueOnce([OWNER]).mockResolvedValue([OWNER, NEWCOMER]);

    const { result } = setup(new Map([[9, cursorOf(9)]]));

    await waitFor(() => expect(result.current?.members).toHaveLength(2));
    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(2));
    expect(result.current?.members.map((member) => member.name)).toEqual(['민준', '준호']);
  });

  it('다시 조회해도 목록에 없으면 더 조회하지 않는다', async () => {
    fetchMembers.mockReset().mockResolvedValue([OWNER]);

    setup(new Map([[9, cursorOf(9)]]));

    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetchMembers).toHaveBeenCalledTimes(2);
  });

  it('목록에 없는 사람이 나갔다가 다시 들어오면 멤버 목록을 다시 조회한다', async () => {
    fetchMembers.mockReset().mockResolvedValue([OWNER]);
    const cursors = { current: new Map([[9, cursorOf(9)]]) };
    const { rerender } = setupWith(cursors);
    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(2));

    cursors.current = new Map();
    rerender();
    cursors.current = new Map([[9, cursorOf(9)]]);
    rerender();

    await waitFor(() => expect(fetchMembers).toHaveBeenCalledTimes(3));
  });

  it('개인 롤링 페이퍼는 멤버 목록 없이 보는 중인 사람을 표시한다', () => {
    fetchMembers.mockClear();
    const { result } = setupWith({ current: new Map([[9, cursorOf(9)]]) }, false);

    expect(fetchMembers).not.toHaveBeenCalled();
    expect(result.current?.viewing).toBe(2);
    expect(result.current?.members.map((member) => member.name)).toEqual(['민준', '준호']);
  });

  it('개인 롤링 페이퍼에서 커서 공유에 연결되지 않았으면 표시하지 않는다', () => {
    const { result } = setupWith({ current: new Map() }, false, false);

    expect(result.current).toBeNull();
  });
});
