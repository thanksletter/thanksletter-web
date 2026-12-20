import { beforeEach, describe, expect, it, vi } from 'vitest';

import { movePostIt, type RollingNote, updatePostIt } from '@/entities/rolling-paper';

import { placeNote } from './edit-note';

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
});
