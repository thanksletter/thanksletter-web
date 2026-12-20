import { beforeEach, describe, expect, it, vi } from 'vitest';

import { movePostIt, type RollingNote, updatePostIt } from '@/entities/rolling-paper';

import { placeNote, savedPlacementOf } from './edit-note';

vi.mock('@/entities/rolling-paper', () => ({ movePostIt: vi.fn(), updatePostIt: vi.fn() }));

const note = { id: 'note', x: 0, y: 0, width: 220, height: 140, tilt: 0 } as RollingNote;

describe('placeNote', () => {
  beforeEach(() => vi.clearAllMocks());

  it('크기와 위치가 함께 바뀌면 크기 저장을 기다리지 않고 위치를 전송한다', () => {
    vi.mocked(updatePostIt).mockReturnValue(new Promise(() => undefined));
    vi.mocked(movePostIt).mockResolvedValue(undefined);

    void placeNote(note, { ...note, x: 10, width: 240 });

    expect(updatePostIt).toHaveBeenCalledTimes(1);
    expect(movePostIt).toHaveBeenCalledWith('note', expect.objectContaining({ x: 10 }));
  });

  it('위치만 바뀌면 크기를 저장하지 않는다', async () => {
    vi.mocked(movePostIt).mockResolvedValue(undefined);

    await placeNote(note, { ...note, y: 10 });

    expect(updatePostIt).not.toHaveBeenCalled();
    expect(movePostIt).toHaveBeenCalledTimes(1);
  });

  it('크기 저장만 실패하면 원래 오류를 전달하고 저장된 위치를 알려 준다', async () => {
    const failure = new Error('크기 저장 실패');
    vi.mocked(updatePostIt).mockRejectedValue(failure);
    vi.mocked(movePostIt).mockResolvedValue(undefined);

    const error: unknown = await placeNote(note, { ...note, x: 10, width: 240 }).catch(
      (reason: unknown) => reason,
    );

    expect(error).toBe(failure);
    expect(savedPlacementOf(error, note)).toEqual({ ...note, x: 10 });
  });

  it('저장 결과를 모르는 오류는 이전 상태로 되돌린다', () => {
    expect(savedPlacementOf(new Error('다른 오류'), note)).toBe(note);
  });
});
