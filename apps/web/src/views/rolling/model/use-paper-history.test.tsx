import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, saveFriends } from '@/entities/friend';
import type * as rollingPaper from '@/entities/rolling-paper';
import { fetchFriendShareToken, type RollingNote } from '@/entities/rolling-paper';

import { useAuthorPaper } from './use-author-paper';
import { useDialogs } from './use-dialogs';
import { usePaperHistory } from './use-paper-history';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/entities/rolling-paper', async (importOriginal) => ({
  ...(await importOriginal<typeof rollingPaper>()),
  fetchFriendShareToken: vi.fn(),
}));

const DETAIL = { id: 'note', author: '가람', authorUserSeq: 3, mine: false } as RollingNote;

function setup() {
  const loadPaper = vi.fn();
  const { result } = renderHook(() => {
    const dialogs = useDialogs();
    usePaperHistory({
      screens: { view: 'paper', routedSearchRef: { current: null }, showHub: vi.fn() },
      route: vi.fn(),
      menus: { closeAll: vi.fn() },
      dialogs,
    } as unknown as Parameters<typeof usePaperHistory>[0]);
    const openAuthorPaper = useAuthorPaper({
      state: { owner: 'paper' },
      dialogs,
      navigation: { loadPaper },
      detail: DETAIL,
      notify: vi.fn(),
    } as unknown as Parameters<typeof useAuthorPaper>[0]);
    return { dialogs, openAuthorPaper };
  });
  return { result, loadPaper };
}

describe('usePaperHistory', () => {
  beforeEach(() => {
    localStorage.clear();
    saveFriends({
      ...readFriends(),
      friends: [{ id: '3', uid: '3', name: '가람', tone: 2, sub: '' }],
    });
  });

  it('뒤로 갔다가 돌아와도 포스트잇 창을 닫고 작성자 페이퍼 조회를 취소한다', async () => {
    let finish = (_token: string) => {};
    vi.mocked(fetchFriendShareToken).mockReturnValue(new Promise((done) => (finish = done)));
    const { result, loadPaper } = setup();
    act(() => result.current.dialogs.openDialog('note'));
    act(() => result.current.openAuthorPaper());
    expect(fetchFriendShareToken).toHaveBeenCalledWith('3');

    act(() => void window.dispatchEvent(new PopStateEvent('popstate')));
    act(() => void window.dispatchEvent(new PopStateEvent('popstate')));
    await act(() => Promise.resolve(finish('token')));

    expect(result.current.dialogs.dialog).toBeNull();
    expect(loadPaper).not.toHaveBeenCalled();
  });
});
