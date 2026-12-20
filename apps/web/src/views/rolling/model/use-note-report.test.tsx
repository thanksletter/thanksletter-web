import { QueryClient, QueryClientProvider, QueryObserver } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { noteKeys } from '@/entities/letter';
import { paperQuery, type RollingNote, type StoredPaper } from '@/entities/rolling-paper';
import { readUserId } from '@/entities/user';
import { blockNoteAuthor } from '@/features/block-user';

import { useNoteReport } from './use-note-report';

vi.mock('@/features/block-user', () => ({ blockNoteAuthor: vi.fn() }));

const noteOf = (id: string, authorUserSeq: number) =>
  ({ id, author: '가람', authorUserSeq, mine: false }) as RollingNote;

const NOTES = [noteOf('a', 7), noteOf('b', 8)];

function setup() {
  const client = new QueryClient();
  const { queryKey } = paperQuery('mine');
  client.setQueryData(queryKey, { key: 'mine', notes: NOTES } as StoredPaper);
  const letters = noteKeys.box(readUserId(), 'received');
  client.setQueryData(letters, ['편지']);
  const state = { owner: 'mine', select: vi.fn(), syncNotes: vi.fn() };
  const dialogs = { openDialog: vi.fn(), closeDialog: vi.fn() };
  const notify = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const deps = { state, dialogs, detail: NOTES[0], notify } as unknown as Parameters<
    typeof useNoteReport
  >[0];
  const { result } = renderHook(() => useNoteReport(deps), { wrapper });
  const confirm = () =>
    act(async () => {
      result.current.confirmBlock();
      await Promise.resolve();
    });
  return {
    confirm,
    dialogs,
    notify,
    client,
    lettersKey: letters,
    letters: () => client.getQueryData(letters),
    ids: () => client.getQueryData(queryKey)?.notes.map((n) => n.id),
  };
}

describe('useNoteReport 작성자 차단', () => {
  beforeEach(() => vi.mocked(blockNoteAuthor).mockReset());

  it('서버에 차단을 저장한 후 이름이 같은 다른 작성자의 포스트잇은 유지한다', async () => {
    vi.mocked(blockNoteAuthor).mockResolvedValueOnce('차단했어요');
    const { confirm, notify, ids } = setup();

    await confirm();

    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('차단했어요'));
    expect(blockNoteAuthor).toHaveBeenCalledWith(7, '가람');
    expect(ids()).toEqual(['b']);
  });

  it('차단하면 이전에 조회한 편지를 비우고 실패하면 유지한다', async () => {
    vi.mocked(blockNoteAuthor).mockRejectedValueOnce(new Error('실패'));
    const { confirm, notify, letters } = setup();

    await confirm();
    await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(1));
    expect(letters()).toEqual(['편지']);

    vi.mocked(blockNoteAuthor).mockResolvedValueOnce('차단했어요');
    await confirm();
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('차단했어요'));
    expect(letters()).toBeUndefined();
  });

  it('편지함을 이미 열었으면 차단한 후 편지를 다시 조회한다', async () => {
    vi.mocked(blockNoteAuthor).mockResolvedValueOnce('차단했어요');
    const { confirm, client, lettersKey } = setup();
    const observer = new QueryObserver(client, {
      queryKey: lettersKey,
      queryFn: () => Promise.resolve([]),
      staleTime: Infinity,
    });
    const stop = observer.subscribe(() => undefined);

    await confirm();

    await vi.waitFor(() => expect(observer.getCurrentResult().data).toEqual([]));
    stop();
  });

  it('차단에 실패하면 포스트잇과 확인 창을 유지한다', async () => {
    vi.mocked(blockNoteAuthor).mockRejectedValueOnce(new Error('실패'));
    const { confirm, dialogs, notify, ids } = setup();

    await confirm();

    await vi.waitFor(() => expect(notify).toHaveBeenCalled());
    expect(ids()).toEqual(['a', 'b']);
    expect(dialogs.closeDialog).not.toHaveBeenCalled();
  });
});
