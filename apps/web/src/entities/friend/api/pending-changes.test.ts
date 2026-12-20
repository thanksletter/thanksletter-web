import { beforeEach, describe, expect, it, vi } from 'vitest';

const loadModule = async () => {
  vi.resetModules();
  return import('./pending-changes');
};

describe('되돌릴 수 있는 친구 변경', () => {
  beforeEach(() => localStorage.clear());

  it('다른 탭에서 보류한 변경도 동기화 결과에서 제외한 뒤 되돌리면 다시 포함한다', async () => {
    const holder = await loadModule();
    holder.holdChange(holder.friendChange('1'));
    const other = await loadModule();

    expect(other.trackChanges()()(other.friendChange('1'))).toBe(true);
    holder.undoChange(holder.friendChange('1'));
    expect(other.trackChanges()()(other.friendChange('1'))).toBe(false);
  });

  it('동기화를 시작한 뒤 확정한 변경만 그 동기화에서 제외한다', async () => {
    const pending = await loadModule();
    const change = pending.friendChange('1');
    pending.holdChange(change);
    const before = pending.trackChanges();

    pending.settleChange(change);
    const after = pending.trackChanges();

    expect(before()(change)).toBe(true);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1);
    expect(pending.trackChanges()()(change)).toBe(false);
    expect(after()(change)).toBe(true);
    vi.restoreAllMocks();
  });
});
