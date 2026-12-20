import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { block } from '@/entities/friend';
import {
  DEFAULT_BG,
  MINE,
  paperQuery,
  readSeen,
  type RollingNote,
  type StoredPaper,
} from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';

import { usePaperState } from './use-paper-state';

const noteOf = (id: string, author: string) =>
  ({
    id,
    author,
    authorUserSeq: 7,
    mine: false,
    text: '고마워',
    x: 0,
    y: 0,
  }) as unknown as RollingNote;

const paperOf = (key: string, name: string, notes: RollingNote[]): StoredPaper => ({
  key,
  paperId: `${key}-id`,
  linkToken: null,
  shareToken: null,
  kind: key === MINE ? 'mine' : 'group',
  name,
  desc: '',
  background: DEFAULT_BG,
  owner: true,
  notes,
});

function setup(paper: StoredPaper) {
  const queryClient = new QueryClient();
  const save = (next: StoredPaper) => queryClient.setQueryData(paperQuery(next.key).queryKey, next);
  save(paper);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => usePaperState(true), { wrapper });
  act(() => result.current.openPaper(paper.key));
  return { result, save };
}

describe('usePaperState', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('최신 내용으로 갱신하면 새 포스트잇과 이름을 표시하고 화면 위치를 조정한다', () => {
    const { result, save } = setup(paperOf(MINE, '내 롤링 페이퍼', [noteOf('note000001', '가람')]));
    const { refitToken, fitToken } = result.current;

    act(() => {
      save(
        paperOf(MINE, '내 롤링 페이퍼', [
          noteOf('note000001', '가람'),
          noteOf('note000002', '나래'),
        ]),
      );
      result.current.updatePaper(MINE);
    });

    expect(result.current.notes.map((note) => note.id)).toEqual(['note000001', 'note000002']);
    expect(result.current.fresh.has('note000002')).toBe(true);
    expect(result.current.title).toBe('내 롤링 페이퍼');
    expect(result.current.refitToken).toBe(refitToken + 1);
    expect(result.current.fitToken).toBe(fitToken);
  });

  it('보는 중에 도착한 포스트잇을 새 글로 표시하고 확인한 것으로 저장한다', () => {
    const { result, save } = setup(paperOf(MINE, '내 롤링 페이퍼', []));
    const { refitToken } = result.current;

    act(() => {
      save(paperOf(MINE, '내 롤링 페이퍼', [noteOf('note000002', '나래')]));
      result.current.syncNotes(MINE);
    });

    expect(result.current.fresh.has('note000002')).toBe(true);
    expect(readSeen()).toContain('note000002');
    expect(result.current.refitToken).toBe(refitToken);
  });

  it('변경된 그룹 이름을 제목에 반영한다', () => {
    const { result, save } = setup(paperOf('group00001', '개발팀', []));

    act(() => {
      save(paperOf('group00001', '디자인팀', []));
      result.current.updatePaper('group00001');
    });

    expect(result.current.title).toBe('디자인팀');
  });

  it('다른 롤링 페이퍼를 보고 있으면 화면을 변경하지 않는다', () => {
    const { result, save } = setup(paperOf('group00001', '개발팀', []));
    const { refitToken } = result.current;

    act(() => {
      save(paperOf('group00002', '디자인팀', []));
      result.current.updatePaper('group00002');
    });

    expect(result.current.title).toBe('개발팀');
    expect(result.current.refitToken).toBe(refitToken);
  });

  it('차단한 사람과 이름이 같은 다른 작성자의 포스트잇을 표시한다', () => {
    block({ id: '3', name: '가람', uid: '3', date: '오늘' });

    const { result } = setup(paperOf(MINE, '내 롤링 페이퍼', [noteOf('note000001', '가람')]));

    expect(result.current.notes.map((note) => note.id)).toEqual(['note000001']);
  });

  it('나와 이름이 같은 다른 작성자의 포스트잇을 새 포스트잇으로 표시한다', () => {
    saveUser('가람', 1);

    const { result } = setup(paperOf(MINE, '내 롤링 페이퍼', [noteOf('note000001', '가람')]));

    expect(result.current.fresh.has('note000001')).toBe(true);
  });
});
