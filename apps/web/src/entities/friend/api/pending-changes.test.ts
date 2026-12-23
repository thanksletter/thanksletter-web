import { beforeEach, describe, expect, it, vi } from 'vitest';

import { USER_KEY } from '@/shared/lib/session-user';
import { writeJSON } from '@/shared/lib/store';

const signIn = (userSeq: number) => writeJSON(USER_KEY, { name: '회원', userSeq });

const loadModule = async () => {
  vi.resetModules();
  return import('./pending-changes');
};

describe('되돌릴 수 있는 친구 변경', () => {
  beforeEach(() => {
    localStorage.clear();
    signIn(3);
  });

  it('다른 탭에서 보류한 변경도 동기화 결과에서 제외한 뒤 되돌리면 다시 포함한다', async () => {
    const holder = await loadModule();
    holder.holdChange(holder.friendChange('1'));
    const other = await loadModule();

    expect(other.trackChanges()(other.friendChange('1'))).toBe(true);
    holder.undoChange(holder.friendChange('1'));
    expect(other.trackChanges()(other.friendChange('1'))).toBe(false);
  });

  it('동기화를 시작한 뒤 확정한 변경만 그 동기화에서 제외한다', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_000);
    const pending = await loadModule();
    const change = pending.friendChange('1');
    pending.holdChange(change);
    const before = pending.trackChanges();

    pending.settleChange(change);
    const after = pending.trackChanges();

    expect(before(change)).toBe(true);
    now.mockReturnValue(1_001);
    expect(pending.trackChanges()(change)).toBe(false);
    expect(after(change)).toBe(true);
    vi.restoreAllMocks();
  });

  it('다른 계정으로 바꾸면 이전 계정의 보류 변경을 적용하지 않는다', async () => {
    const pending = await loadModule();
    pending.holdChange(pending.friendChange('1'));

    signIn(4);

    expect(pending.trackChanges()(pending.friendChange('1'))).toBe(false);
  });

  it('서버 목록에서 이미 사라진 보류 변경은 확정해 다시 친구가 되면 표시한다', async () => {
    const pending = await loadModule();
    const change = pending.friendChange('1');
    pending.holdChange(change);

    pending.settleMissing(new Set(), Date.now() + 1);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1);

    expect(pending.trackChanges()(change)).toBe(false);
    vi.restoreAllMocks();
  });

  it('서버 목록에 남아 있는 보류 변경은 계속 제외한다', async () => {
    const pending = await loadModule();
    const change = pending.friendChange('1');
    pending.holdChange(change);

    pending.settleMissing(new Set([change]), Date.now() + 1);

    expect(pending.trackChanges()(change)).toBe(true);
  });

  it('동기화를 시작한 뒤 보류한 변경은 그 동기화 결과로 확정하지 않는다', async () => {
    const pending = await loadModule();
    const startedAt = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(startedAt + 1);
    const change = pending.friendChange('1');
    pending.holdChange(change);

    pending.settleMissing(new Set(), startedAt);
    vi.spyOn(Date, 'now').mockReturnValue(startedAt + 2);

    expect(pending.trackChanges()(change)).toBe(true);
    vi.restoreAllMocks();
  });

  it('되돌리기 시간이 한참 지난 보류 변경은 적용하지 않는다', async () => {
    const pending = await loadModule();
    const change = pending.friendChange('1');
    pending.holdChange(change);

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 61 * 1000);

    expect(pending.trackChanges()(change)).toBe(false);
    vi.restoreAllMocks();
  });

  it('다른 계정으로 바꾼 뒤 이전 계정의 변경을 확정해도 현재 계정의 보류는 유지한다', async () => {
    const pending = await loadModule();
    const before = pending.friendChange('1');
    pending.holdChange(before);
    signIn(4);
    const current = pending.friendChange('1');
    pending.holdChange(current);

    pending.settleChange(before);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1);

    expect(pending.trackChanges()(current)).toBe(true);
    vi.restoreAllMocks();
  });
});
