import { act, renderHook, waitFor } from '@testing-library/react';
import type * as api from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, saveFriends } from '@/entities/friend';
import type * as rollingPaper from '@/entities/rolling-paper';
import { fetchFriendShareToken, type RollingNote } from '@/entities/rolling-paper';

import { useNoteActions } from './use-note-actions';
import { useNoteSelection } from './use-note-selection';

const openProfile = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  readErrorMessage: (error: Error) => error.message,
  readErrorStatus: (error: Error) => Number(error.message) || null,
}));
vi.mock('@/entities/rolling-paper', async (importOriginal) => ({
  ...(await importOriginal<typeof rollingPaper>()),
  fetchFriendShareToken: vi.fn(),
}));

vi.mock('./use-note-edits', () => ({ useNoteEdits: () => ({}) }));
vi.mock('./use-note-report', () => ({ useNoteReport: () => ({}) }));
vi.mock('./use-author-profile', () => ({ useAuthorProfile: () => ({ openProfile }) }));

const noteOf = (change: Partial<RollingNote>) =>
  ({ id: 'note', author: '가람', authorUserSeq: 7, mine: false, ...change }) as RollingNote;

function setup() {
  const state = {
    owner: 'paper',
    userName: '가람',
    access: { mine: false },
    selected: null,
    select: vi.fn(),
  };
  const dialogs = {
    dialog: null as string | null,
    openDialog: vi.fn((name: string) => (dialogs.dialog = name)),
    closeDialog: vi.fn(() => (dialogs.dialog = null)),
  };
  const navigation = { loadPaper: vi.fn() };
  const notify = vi.fn();
  const deps = { state, dialogs, navigation, notify } as unknown as Parameters<
    typeof useNoteActions
  >[0];
  const { result, rerender } = renderHook(() => useNoteActions(deps));
  const tap = (note: RollingNote, target: Element = document.createElement('p')) =>
    act(() => result.current.tap(note, target));
  return { result, rerender, state, dialogs, navigation, notify, tap };
}

describe('useNoteActions', () => {
  beforeEach(() => {
    localStorage.clear();
    openProfile.mockClear();
    vi.mocked(fetchFriendShareToken).mockReset();
  });

  it('본인 포스트잇을 누르면 선택한다', () => {
    const { state, dialogs, tap } = setup();
    const note = noteOf({ mine: true });

    tap(note);

    expect(state.select).toHaveBeenCalledWith(note);
    expect(dialogs.openDialog).not.toHaveBeenCalled();
  });

  it('나와 이름이 같은 다른 작성자의 포스트잇을 누르면 상세를 연다', () => {
    const { state, dialogs, tap } = setup();

    tap(noteOf({}));

    expect(state.select).not.toHaveBeenCalled();
    expect(dialogs.openDialog).toHaveBeenCalledWith('note');
  });

  it('작성자 이름을 누르면 해당 포스트잇의 작성자 정보를 연다', () => {
    const { tap } = setup();
    const target = document.createElement('span');
    target.setAttribute('data-author-link', '');
    const note = noteOf({});

    tap(note, target);

    expect(openProfile).toHaveBeenCalledWith(note);
  });
});

describe('useNoteActions 작성자의 롤링 페이퍼', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchFriendShareToken).mockReset();
    saveFriends({
      ...readFriends(),
      friends: [{ id: '3', uid: '3', name: '가람', tone: 2, sub: '' }],
    });
  });

  it('회원 번호가 같은 친구가 아니면 열지 않는다', () => {
    const { result, navigation, tap } = setup();

    tap(noteOf({}));
    act(() => result.current.openAuthorPaper());

    expect(fetchFriendShareToken).not.toHaveBeenCalled();
    expect(navigation.loadPaper).not.toHaveBeenCalled();
  });

  it('친구의 공유 토큰을 조회해 롤링 페이퍼를 연다', async () => {
    vi.mocked(fetchFriendShareToken).mockResolvedValue('token');
    const { result, dialogs, navigation, tap } = setup();

    tap(noteOf({ authorUserSeq: 3 }));
    act(() => result.current.openAuthorPaper());

    await waitFor(() => expect(navigation.loadPaper).toHaveBeenCalledWith('link:token', 'push'));
    expect(fetchFriendShareToken).toHaveBeenCalledWith('3');
    expect(dialogs.dialog).toBeNull();
  });

  it.each([
    ['404', '가람 님의 롤링 페이퍼를 확인할 수 없어요.'],
    ['연결 실패', '연결 실패'],
  ])('공유 토큰을 조회하지 못하면(%s) 창을 닫고 안내한다', async (reason, message) => {
    vi.mocked(fetchFriendShareToken).mockRejectedValue(new Error(reason));
    const { result, dialogs, navigation, notify, tap } = setup();

    tap(noteOf({ authorUserSeq: 3 }));
    act(() => result.current.openAuthorPaper());

    await waitFor(() => expect(notify).toHaveBeenCalledWith(message));
    expect(dialogs.dialog).toBeNull();
    expect(navigation.loadPaper).not.toHaveBeenCalled();
  });

  it('조회하는 동안 뒤로 가기로 다른 화면에 가면 이동하지 않는다', async () => {
    let finish = (_token: string) => {};
    vi.mocked(fetchFriendShareToken).mockReturnValue(new Promise((done) => (finish = done)));
    const { result, navigation, tap } = setup();
    tap(noteOf({ authorUserSeq: 3 }));
    act(() => result.current.openAuthorPaper());

    history.replaceState(null, '', '?of=other');
    await act(() => Promise.resolve(finish('token')));

    expect(navigation.loadPaper).not.toHaveBeenCalled();
    history.replaceState(null, '', '/');
  });

  it('조회하는 동안 창을 닫으면 이동하지 않는다', async () => {
    let finish = (_token: string) => {};
    vi.mocked(fetchFriendShareToken).mockReturnValue(new Promise((done) => (finish = done)));
    const { result, rerender, dialogs, navigation, tap } = setup();
    tap(noteOf({ authorUserSeq: 3 }));
    act(() => result.current.openAuthorPaper());

    dialogs.closeDialog();
    rerender();
    await act(() => Promise.resolve(finish('token')));

    expect(navigation.loadPaper).not.toHaveBeenCalled();
  });
});

describe('useNoteSelection', () => {
  it('본인 포스트잇을 선택할 때만 수정 도구를 표시한다', () => {
    const { result } = renderHook(() => useNoteSelection());

    act(() => result.current.select(noteOf({})));
    expect(result.current.selectBar).toBe(false);

    act(() => result.current.select(noteOf({ mine: true })));
    expect(result.current.selectBar).toBe(true);
  });
});
