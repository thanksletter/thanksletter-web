import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  readBrowserMemo,
  readFriends,
  readMemo,
  restoreMemo,
  saveFriends,
  showMemo,
  snapshotMemo,
} from '@/entities/friend';
import {
  myProfileQuery,
  readBrowserStatus,
  saveStatus,
  saveUser,
  STATUS_LOCK,
  type UserProfile,
} from '@/entities/user';
import { http } from '@/shared/api/api-client';
import { readMemberValue, writeMemberValue } from '@/shared/lib/member-store';
import { withSaveLock } from '@/shared/lib/save-lock';

import { applyMovedStatus, moveMemos, moveStatus } from './move-browser-values';

vi.mock('@/shared/api/api-client', () => ({ http: { put: vi.fn(), delete: vi.fn() } }));

const STATUS_PATH = '/api/users/settings/status-message';
const MEMO_PATH = '/api/friends/11/memo';

const profileOf = (statusMessage: string | null) =>
  ({ userSeq: 1, nickname: '가람', statusMessage }) as UserProfile;

const leaveMemo = (id: string, text: string) =>
  writeMemberValue('friend-memo', {
    ...readMemberValue<Record<string, string>>('friend-memo', () => ({})),
    [id]: text,
  });

const saveFriendsWith = (ids: string[], memo: string | null) =>
  saveFriends({
    friends: ids.map((id) => ({ id, uid: id, name: id, tone: 1, sub: '', memo })),
    requests: [],
    sent: [],
    invite: '',
  });

const waitForSave = () => {
  let finish: () => void = () => undefined;
  const saving = withSaveLock(STATUS_LOCK, () => new Promise<void>((done) => (finish = done)));
  return { saving, finish: () => finish() };
};

describe('브라우저에 남은 상태 메시지 이전', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('서버에 상태 메시지가 없으면 브라우저 값을 한 번만 옮기고 지운다', async () => {
    saveStatus('브라우저 상태');

    await expect(moveStatus(profileOf(null))).resolves.toBe('브라우저 상태');
    await expect(moveStatus(profileOf(null))).resolves.toBeNull();

    expect(http.put).toHaveBeenCalledOnce();
    expect(http.put).toHaveBeenCalledWith(STATUS_PATH, {
      json: { statusMessage: '브라우저 상태' },
    });
    expect(readBrowserStatus()).toBe('');
  });

  it('옮긴 상태 메시지를 내 정보 캐시에 반영한다', async () => {
    saveStatus('브라우저 상태');
    const client = new QueryClient();
    const { queryKey } = myProfileQuery();
    client.setQueryData(queryKey, profileOf(null));

    await applyMovedStatus(client, await moveStatus(profileOf(null)));

    expect(client.getQueryData(queryKey)?.statusMessage).toBe('브라우저 상태');
  });

  it('서버에 상태 메시지가 있으면 옮기지 않고 브라우저 값만 지운다', async () => {
    saveStatus('브라우저 상태');

    await expect(moveStatus(profileOf('서버 상태'))).resolves.toBeNull();

    expect(http.put).not.toHaveBeenCalled();
    expect(readBrowserStatus()).toBe('');
  });

  it('옮기지 못하면 브라우저 값을 남겨 다음에 다시 옮긴다', async () => {
    saveStatus('브라우저 상태');
    vi.mocked(http.put).mockRejectedValueOnce(new Error('실패'));

    await expect(moveStatus(profileOf(null))).resolves.toBeNull();
    expect(readBrowserStatus()).toBe('브라우저 상태');
    await expect(moveStatus(profileOf(null))).resolves.toBe('브라우저 상태');

    expect(http.put).toHaveBeenCalledTimes(2);
    expect(readBrowserStatus()).toBe('');
  });

  it('사용자가 상태 메시지를 저장하는 동안에는 옮기지 않는다', async () => {
    saveStatus('브라우저 상태');
    const { saving, finish } = waitForSave();

    await expect(moveStatus(profileOf(null))).resolves.toBeNull();
    finish();
    await saving;

    expect(http.put).not.toHaveBeenCalled();
    expect(readBrowserStatus()).toBe('브라우저 상태');
  });

  it('다른 회원으로 바뀐 뒤에는 이전 회원의 상태 메시지를 옮기지 않는다', async () => {
    saveStatus('브라우저 상태');
    saveUser('나래', 2);

    await expect(moveStatus(profileOf(null))).resolves.toBeNull();

    expect(http.put).not.toHaveBeenCalled();
  });
});

describe('브라우저에 남은 친구 메모 이전', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('서버에 친구 메모가 없으면 한 번만 옮기고 목록에 반영한다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], null);

    await moveMemos(1);
    await moveMemos(1);

    expect(http.put).toHaveBeenCalledOnce();
    expect(http.put).toHaveBeenCalledWith(MEMO_PATH, { json: { memo: '브라우저 메모' } });
    expect(readBrowserMemo('11')).toBe('');
    expect(readFriends().friends[0]?.memo).toBe('브라우저 메모');
    expect(readMemo('11')).toBe('브라우저 메모');
  });

  it('서버에 친구 메모가 있으면 옮기지 않고 브라우저 메모만 지운다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], '서버 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readBrowserMemo('11')).toBe('');
    expect(readMemo('11')).toBe('서버 메모');
  });

  it('옮기지 못하면 브라우저 메모를 남겨 다음에 다시 옮긴다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], null);
    vi.mocked(http.put).mockRejectedValueOnce(new Error('실패'));

    await moveMemos(1);
    expect(readBrowserMemo('11')).toBe('브라우저 메모');
    await moveMemos(1);

    expect(http.put).toHaveBeenCalledTimes(2);
    expect(readBrowserMemo('11')).toBe('');
    expect(readMemo('11')).toBe('브라우저 메모');
  });

  it('사용자가 메모를 저장하는 동안에는 옮기지 않는다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], null);
    let finish: () => void = () => undefined;
    const saving = withSaveLock('memo:1:11', () => new Promise<void>((done) => (finish = done)));

    await moveMemos(1);
    finish();
    await saving;

    expect(http.put).not.toHaveBeenCalled();
    expect(readBrowserMemo('11')).toBe('브라우저 메모');
  });

  it('옮기는 사이 회원이 바뀌면 남은 메모를 다른 회원으로 보내지 않는다', async () => {
    leaveMemo('11', '메모1');
    leaveMemo('12', '메모2');
    saveFriendsWith(['11', '12'], null);
    vi.mocked(http.put).mockImplementationOnce(() => {
      saveUser('다른 회원', 2);
      return Promise.resolve() as never;
    });

    await moveMemos(1);

    expect(http.put).toHaveBeenCalledOnce();
    saveUser('가람', 1);
    expect(readBrowserMemo('12')).toBe('메모2');
  });

  it('다른 회원으로 바뀐 뒤에는 이전 회원의 목록으로 메모를 옮기지 않는다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], null);
    saveUser('나래', 2);

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
  });
});

describe('이전 버전에서 보내지 못한 친구 메모 이전', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
    vi.mocked(http.delete)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('보내지 못한 수정은 서버 메모가 있어도 옮긴다', async () => {
    leaveMemo('11', '수정한 메모');
    writeMemberValue('unsent-memo', ['11']);
    saveFriendsWith(['11'], '서버 메모');

    await moveMemos(1);

    expect(http.put).toHaveBeenCalledWith(MEMO_PATH, { json: { memo: '수정한 메모' } });
    expect(readMemo('11')).toBe('수정한 메모');
    expect(readMemberValue('unsent-memo', () => [])).toEqual([]);
  });

  it('보내지 못한 삭제는 서버 메모도 삭제한다', async () => {
    writeMemberValue('unsent-memo', ['11']);
    saveFriendsWith(['11'], '서버 메모');

    await moveMemos(1);

    expect(http.delete).toHaveBeenCalledWith(MEMO_PATH);
    expect(readMemo('11')).toBe('');
    expect(readMemberValue('unsent-memo', () => [])).toEqual([]);
  });

  it('서버 메모와 같으면 보내지 않고 기록만 지운다', async () => {
    leaveMemo('11', '서버 메모');
    writeMemberValue('unsent-memo', ['11']);
    saveFriendsWith(['11'], '서버 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemberValue('unsent-memo', () => [])).toEqual([]);
  });
});

describe('저장과 겹친 친구 메모 이전', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('저장 중인 메모를 서버 메모로 보고 브라우저 메모를 지우지 않는다', async () => {
    leaveMemo('11', '브라우저 메모');
    saveFriendsWith(['11'], null);
    let fail: () => void = () => undefined;
    const saving = withSaveLock('memo:1:11', async () => {
      const before = snapshotMemo('11');
      showMemo('11', '새 메모');
      await new Promise<void>((done) => (fail = done));
      restoreMemo('11', before);
    });
    await vi.waitFor(() => expect(readMemo('11')).toBe('새 메모'));

    await moveMemos(1);
    fail();
    await saving;

    expect(readBrowserMemo('11')).toBe('브라우저 메모');
  });
});
