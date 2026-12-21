import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { writeMemberValue } from '@/shared/lib/member-store';
import { USER_KEY } from '@/shared/lib/session-user';

import { readFriends, saveFriends } from './demo-friends';
import {
  keepSavedMemos,
  readMemo,
  restoreMemo,
  saveServerMemo,
  showMemo,
  snapshotMemo,
} from './demo-memos';
import {
  fetchFriends,
  fetchReceivedRequests,
  fetchSentRequests,
  issueFriendInvitation,
} from './friend-api';
import { syncFriends } from './friend-sync';

vi.mock('./friend-api', () => ({
  fetchFriends: vi.fn(),
  fetchReceivedRequests: vi.fn(),
  fetchSentRequests: vi.fn(),
  issueFriendInvitation: vi.fn(),
}));

const friendWith = (memo: string | null) => ({
  friendSeq: 1,
  userSeq: 11,
  nickname: '나래',
  memo,
});

describe('친구 메모와 친구 목록 동기화', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '가람', userSeq: 1 }));
    saveFriends({
      friends: [{ id: '11', uid: '11', name: '나래', tone: 1, sub: '', memo: '이전 메모' }],
      requests: [],
      sent: [],
      invite: '',
    });
    vi.mocked(fetchReceivedRequests).mockResolvedValue([]);
    vi.mocked(fetchSentRequests).mockResolvedValue([]);
    vi.mocked(issueFriendInvitation).mockResolvedValue({ token: 't', shortUrl: '' });
  });
  afterEach(() => vi.useRealTimers());

  it('저장 전에 조회한 목록이 늦게 도착해도 시간이 지난 뒤 저장한 메모를 표시한다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    let arrive: (friends: ReturnType<typeof friendWith>[]) => void = () => undefined;
    vi.mocked(fetchFriends).mockReturnValue(new Promise((done) => (arrive = done)));

    const syncing = syncFriends(1);
    showMemo('11', '새 메모');
    saveServerMemo('11', '새 메모');
    arrive([friendWith('이전 메모')]);
    await syncing;
    vi.setSystemTime(Date.now() + 120_000);

    expect(readMemo('11')).toBe('새 메모');
  });

  it('저장 전후로 겹친 조회 중 먼저 시작한 조회가 늦게 도착해도 저장한 메모를 표시한다', async () => {
    let arriveFirst: (friends: ReturnType<typeof friendWith>[]) => void = () => undefined;
    vi.mocked(fetchFriends).mockReturnValueOnce(new Promise((done) => (arriveFirst = done)));
    const first = syncFriends(1);
    showMemo('11', '새 메모');
    saveServerMemo('11', '새 메모');
    vi.mocked(fetchFriends).mockResolvedValueOnce([friendWith('새 메모')]);
    await new Promise((done) => setTimeout(done, 2));
    await syncFriends(1);

    arriveFirst([friendWith('이전 메모')]);
    await first;

    expect(readMemo('11')).toBe('새 메모');
  });

  it('저장하는 동안 도착한 서버 메모를 저장 실패 뒤에 표시한다', async () => {
    saveFriends({
      friends: [{ id: '11', uid: '11', name: '나래', tone: 1, sub: '' }],
      requests: [],
      sent: [],
      invite: '',
    });
    const before = snapshotMemo('11');
    showMemo('11', '새 메모');
    vi.mocked(fetchFriends).mockResolvedValueOnce([friendWith('서버 메모')]);
    await syncFriends(1);

    restoreMemo('11', before);

    expect(readMemo('11')).toBe('서버 메모');
  });

  it('앞서 저장에 성공한 메모는 뒤이은 저장이 실패해도 늦게 도착한 목록으로 되돌리지 않는다', async () => {
    let arrive: (friends: ReturnType<typeof friendWith>[]) => void = () => undefined;
    vi.mocked(fetchFriends).mockReturnValueOnce(new Promise((done) => (arrive = done)));
    const syncing = syncFriends(1);
    showMemo('11', '첫 메모');
    saveServerMemo('11', '첫 메모');
    const before = snapshotMemo('11');
    showMemo('11', '두 번째 메모');

    arrive([friendWith('이전 메모')]);
    await syncing;
    restoreMemo('11', before);

    expect(readMemo('11')).toBe('첫 메모');
  });
  it('다른 탭에서 저장에 성공한 메모는 이 탭의 저장이 실패해도 되돌리지 않는다', () => {
    const before = snapshotMemo('11');
    showMemo('11', '이 탭 메모');
    writeMemberValue('saved-memo', { '11': { text: '다른 탭 메모', at: Date.now() } });

    restoreMemo('11', before);

    expect(readMemo('11')).toBe('다른 탭 메모');
    expect(readFriends().friends[0]?.memo).toBe('다른 탭 메모');
  });

  it('다른 탭에서 저장한 메모는 이후 동기화가 끝나도 늦게 도착한 목록으로 덮지 않는다', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const firstStarted = Date.now();
    vi.setSystemTime(firstStarted + 1_000);
    writeMemberValue('saved-memo', { '11': { text: '다른 탭 메모', at: Date.now() } });
    vi.setSystemTime(firstStarted + 5_000);

    keepSavedMemos([], Date.now());
    const friends = keepSavedMemos(
      [{ id: '11', uid: '11', name: '나래', tone: 1, sub: '', memo: '이전 메모' }],
      firstStarted,
    );

    expect(friends[0]?.memo).toBe('다른 탭 메모');
  });
});
