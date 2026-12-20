import { beforeEach, describe, expect, it } from 'vitest';

import { readFriends, saveFriends } from '@/entities/friend';
import type { RollingNote } from '@/entities/rolling-paper';

import { authorFriend, profileView } from './people';

const noteOf = (change: Partial<RollingNote>) =>
  ({ id: 'note', author: '가람', authorUserSeq: 7, mine: false, ...change }) as RollingNote;

describe('포스트잇 작성자', () => {
  beforeEach(() => {
    localStorage.clear();
    saveFriends({
      ...readFriends(),
      friends: [{ id: '3', uid: '3', name: '가람', tone: 2, sub: '' }],
      sent: [],
    });
  });

  it('친구와 이름만 같은 작성자는 친구로 표시하지 않는다', () => {
    expect(authorFriend(noteOf({}), 'mine')).toBeNull();
    expect(profileView(noteOf({})).action?.mode).toBe('request');
  });

  it('이름이 바뀌어도 회원 번호가 같으면 친구로 표시한다', () => {
    const note = noteOf({ author: '새 이름', authorUserSeq: 3 });

    expect(authorFriend(note, 'mine')?.id).toBe('3');
    expect(profileView(note)).toMatchObject({ uid: '3', action: { mode: 'write' } });
  });

  it('익명 작성자에게는 친구 요청을 표시하지 않는다', () => {
    expect(profileView(noteOf({ author: '익명', authorUserSeq: null })).action).toBeNull();
  });

  it('본인 포스트잇에는 친구 요청을 표시하지 않는다', () => {
    const view = profileView(noteOf({ mine: true }));

    expect(view.title).toBe('가람 (나)');
    expect(view.action).toBeNull();
  });

  it('친구 요청을 보낸 작성자는 요청함으로 표시한다', () => {
    saveFriends({ ...readFriends(), sent: [{ uid: '7', name: '가람', date: '오늘' }] });

    expect(profileView(noteOf({})).action).toMatchObject({ label: '요청함', disabled: true });
  });
});
