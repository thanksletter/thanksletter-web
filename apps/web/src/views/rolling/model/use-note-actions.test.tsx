import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, saveFriends } from '@/entities/friend';
import type { RollingNote } from '@/entities/rolling-paper';

import { useNoteActions } from './use-note-actions';
import { useNoteSelection } from './use-note-selection';

const openProfile = vi.hoisted(() => vi.fn());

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
  const dialogs = { openDialog: vi.fn(), closeDialog: vi.fn() };
  const navigation = { loadPaper: vi.fn() };
  const deps = { state, dialogs, navigation, notify: vi.fn() } as unknown as Parameters<
    typeof useNoteActions
  >[0];
  const { result } = renderHook(() => useNoteActions(deps));
  const tap = (note: RollingNote, target: Element = document.createElement('p')) =>
    act(() => result.current.tap(note, target));
  return { result, state, dialogs, navigation, tap };
}

describe('useNoteActions', () => {
  beforeEach(() => {
    localStorage.clear();
    openProfile.mockClear();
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

  it('작성자의 롤링 페이퍼는 회원 번호가 같은 친구일 때만 연다', () => {
    saveFriends({
      ...readFriends(),
      friends: [{ id: '3', uid: '3', name: '가람', tone: 2, sub: '' }],
    });
    const { result, navigation, tap } = setup();

    tap(noteOf({}));
    act(() => result.current.openAuthorPaper());
    expect(navigation.loadPaper).not.toHaveBeenCalled();

    tap(noteOf({ authorUserSeq: 3 }));
    act(() => result.current.openAuthorPaper());
    expect(navigation.loadPaper).toHaveBeenCalledWith('3', 'push');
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
