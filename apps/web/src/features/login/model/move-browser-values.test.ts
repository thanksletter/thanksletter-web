import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readFriends, readMemo, saveFriends, saveMemo, saveServerMemo } from '@/entities/friend';
import {
  markServerFields,
  readStatus,
  saveStatus,
  saveUser,
  STATUS_LOCK,
  type UserProfile,
} from '@/entities/user';
import { http } from '@/shared/api/api-client';
import { withSaveLock } from '@/shared/lib/save-lock';
import { beginServerFieldsCheck } from '@/shared/lib/server-fields';

import { moveMemos, moveStatus } from './move-browser-values';

vi.mock('@/shared/api/api-client', () => ({ http: { put: vi.fn(), delete: vi.fn() } }));

const STATUS_PATH = '/api/users/settings/status-message';

const profileOf = (statusMessage?: string | null) =>
  ({ userSeq: 1, nickname: '가람', statusMessage }) as UserProfile;

const saveFriendWith = (memo?: string | null) =>
  saveFriends({
    friends: [{ id: '11', uid: '11', name: '나래', tone: 1, sub: '', memo }],
    requests: [],
    sent: [],
    invite: '',
  });

describe('브라우저에 남은 값 이전', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    markServerFields(true);
    vi.mocked(http.put)
      .mockReset()
      .mockResolvedValue(undefined as never);
  });

  it('서버에 상태 메시지가 없으면 브라우저 값을 한 번만 옮긴다', async () => {
    saveStatus('브라우저 상태');

    await expect(moveStatus(profileOf(null))).resolves.toBe('브라우저 상태');
    await expect(moveStatus(profileOf(null))).resolves.toBeNull();

    expect(http.put).toHaveBeenCalledOnce();
    expect(http.put).toHaveBeenCalledWith(STATUS_PATH, {
      json: { statusMessage: '브라우저 상태' },
    });
    expect(readStatus()).toBe('');
  });

  it('서버에 상태 메시지가 있으면 서버 값을 사용한다', async () => {
    saveStatus('브라우저 상태');

    await moveStatus(profileOf('서버 상태'));

    expect(http.put).not.toHaveBeenCalled();
    expect(readStatus()).toBe('서버 상태');
  });

  it('상태 메시지를 지원하지 않는 이전 서버에서는 브라우저 값을 유지한다', async () => {
    saveStatus('브라우저 상태');

    await moveStatus(profileOf());

    expect(http.put).not.toHaveBeenCalled();
    expect(readStatus()).toBe('브라우저 상태');
  });

  it('옮기지 못하면 브라우저 값을 남겨 다음에 다시 옮긴다', async () => {
    saveStatus('브라우저 상태');
    vi.mocked(http.put).mockRejectedValueOnce(new Error('실패'));

    await moveStatus(profileOf(null));
    expect(readStatus()).toBe('브라우저 상태');
    await moveStatus(profileOf(null));

    expect(http.put).toHaveBeenCalledTimes(2);
  });

  it('서버에 친구 메모가 없을 때만 브라우저 메모를 한 번 옮긴다', async () => {
    saveMemo('11', '브라우저 메모');
    saveFriendWith(null);

    await moveMemos(1);
    saveFriendWith(null);
    await moveMemos(1);

    expect(http.put).toHaveBeenCalledOnce();
    expect(http.put).toHaveBeenCalledWith('/api/friends/11/memo', {
      json: { memo: '브라우저 메모' },
    });
  });

  it('옮긴 메모를 친구 목록에 바로 반영한다', async () => {
    saveMemo('11', '브라우저 메모');
    saveFriendWith(null);

    await moveMemos(1);

    expect(readFriends().friends[0]?.memo).toBe('브라우저 메모');
    expect(readMemo('11')).toBe('브라우저 메모');
  });

  it('서버에 친구 메모가 있으면 브라우저 메모를 옮기지 않고 서버 값을 사용한다', async () => {
    saveMemo('11', '브라우저 메모');
    saveFriendWith('서버 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('서버 메모');
  });

  it('메모를 지원하지 않는 이전 서버에서는 브라우저 메모를 유지한다', async () => {
    markServerFields(false);
    saveMemo('11', '브라우저 메모');
    saveFriendWith();

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('브라우저 메모');
  });

  it('옮기는 사이 회원이 바뀌면 남은 메모를 다른 회원으로 보내지 않는다', async () => {
    saveMemo('11', '메모1');
    saveMemo('12', '메모2');
    saveFriends({
      friends: ['11', '12'].map((id) => ({ id, uid: id, name: id, tone: 1, sub: '', memo: null })),
      requests: [],
      sent: [],
      invite: '',
    });
    vi.mocked(http.put).mockImplementationOnce(() => {
      saveUser('다른 회원', 2);
      markServerFields(true);
      return Promise.resolve() as never;
    });

    await moveMemos(1);

    expect(http.put).toHaveBeenCalledOnce();
    saveUser('가람', 1);
    expect(readMemo('12')).toBe('메모2');
  });

  it('이전 서버로 돌아가면 브라우저에 저장한 상태 메시지를 표시한다', async () => {
    markServerFields(true);
    await moveStatus(profileOf('서버 상태'));
    markServerFields(false);

    saveStatus('브라우저 상태');

    expect(readStatus()).toBe('브라우저 상태');
  });

  it('사용자가 상태 메시지를 저장하는 동안에는 브라우저 값을 옮기지 않는다', async () => {
    saveStatus('브라우저 상태');
    let finish: () => void = () => undefined;
    const saving = withSaveLock(STATUS_LOCK, () => new Promise<void>((done) => (finish = done)));

    await expect(moveStatus(profileOf(null))).resolves.toBeNull();
    finish();
    await saving;

    expect(http.put).not.toHaveBeenCalled();
  });

  it('사용자가 메모를 저장하는 동안에는 브라우저 메모를 옮기지 않는다', async () => {
    saveMemo('11', '브라우저 메모');
    saveFriendWith(null);
    let finish: () => void = () => undefined;
    const saving = withSaveLock('memo:1:11', () => new Promise<void>((done) => (finish = done)));

    await moveMemos(1);
    finish();
    await saving;

    expect(http.put).not.toHaveBeenCalled();
  });

  it('다른 회원으로 바뀐 뒤에는 이전 회원의 목록으로 메모를 옮기지 않는다', async () => {
    saveMemo('11', '브라우저 메모');
    saveFriendWith(null);
    saveUser('나래', 2);
    markServerFields(true);

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
  });

  it('서버 지원을 확인하기 전에 저장한 메모는 서버 메모보다 우선해 옮긴다', async () => {
    markServerFields(false);
    beginServerFieldsCheck();
    saveMemo('11', '새 메모');
    markServerFields(true);
    saveFriendWith('서버 메모');

    await moveMemos(1);

    expect(http.put).toHaveBeenCalledWith('/api/friends/11/memo', { json: { memo: '새 메모' } });
    expect(readMemo('11')).toBe('새 메모');
  });

  it('서버 지원을 확인하기 전에 저장한 메모를 옮기지 못하면 남겨 다음에 다시 옮긴다', async () => {
    markServerFields(false);
    beginServerFieldsCheck();
    saveMemo('11', '새 메모');
    markServerFields(true);
    saveFriendWith('서버 메모');
    vi.mocked(http.put).mockRejectedValueOnce(new Error('실패'));

    await moveMemos(1);
    saveFriendWith('서버 메모');
    await moveMemos(1);

    expect(http.put).toHaveBeenCalledTimes(2);
    expect(readMemo('11')).toBe('새 메모');
  });

  it('이전 서버를 확인한 뒤 저장한 메모는 이후 서버 메모를 덮어쓰지 않는다', async () => {
    markServerFields(false);
    saveMemo('11', '이전 서버 메모');
    markServerFields(true);
    saveFriendWith('다른 기기 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('다른 기기 메모');
  });

  it('확인 결과가 이전 서버이면 확인 전에 저장한 메모도 이후 서버 메모를 덮어쓰지 않는다', async () => {
    markServerFields(false);
    beginServerFieldsCheck();
    saveMemo('11', '이전 서버 메모');
    markServerFields(false);
    await moveMemos(1);
    markServerFields(true);
    saveFriendWith('다른 기기 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('다른 기기 메모');
  });

  it('서버 지원을 확인하기 전에 지운 메모는 서버에서도 삭제한다', async () => {
    saveMemo('11', '브라우저 메모');
    markServerFields(false);
    beginServerFieldsCheck();
    saveMemo('11', '');
    markServerFields(true);
    saveFriendWith('서버 메모');
    vi.mocked(http.delete)
      .mockReset()
      .mockResolvedValue(undefined as never);

    await moveMemos(1);

    expect(http.delete).toHaveBeenCalledWith('/api/friends/11/memo');
    expect(readMemo('11')).toBe('');
  });

  it('서버 지원을 확인하기 전에 서버에 저장한 메모는 다음 접속에서 지우지 않는다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    saveMemo('11', '남은 메모');
    beginServerFieldsCheck();
    saveServerMemo('11', '서버에 저장한 메모');
    vi.setSystemTime(Date.now() + 120_000);
    markServerFields(true);
    saveFriendWith('서버에 저장한 메모');
    vi.mocked(http.delete)
      .mockReset()
      .mockResolvedValue(undefined as never);

    await moveMemos(1);
    vi.useRealTimers();

    expect(http.delete).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('서버에 저장한 메모');
  });

  it('이전 서버를 확인한 뒤 이전 처리 전에 페이지를 닫아도 이후 서버 메모를 덮어쓰지 않는다', async () => {
    markServerFields(false);
    beginServerFieldsCheck();
    saveMemo('11', '이전 서버 메모');
    markServerFields(false);
    markServerFields(true);
    saveFriendWith('다른 기기 메모');

    await moveMemos(1);

    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('다른 기기 메모');
  });
});
