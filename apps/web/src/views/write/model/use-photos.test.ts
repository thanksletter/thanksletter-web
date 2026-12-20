import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shrinkImage } from '@/shared/lib/shrink-image';

import { DUPLICATE_ERROR, usePhotos } from './use-photos';

vi.mock('@/shared/lib/shrink-image', () => ({ shrinkImage: vi.fn() }));

const fileOf = (name: string) => new File([name], name, { type: 'image/png' });

async function attach(initial: string[], ...batches: string[][]) {
  const { result } = renderHook(() => usePhotos(initial));
  for (const names of batches) {
    await act(async () => {
      result.current.addFiles(names.map(fileOf));
      await vi.runAllTimersAsync();
    });
  }
  return result.current;
}

describe('usePhotos', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(shrinkImage).mockImplementation((file) => Promise.resolve(`data:${file.name}`));
  });
  afterEach(() => vi.useRealTimers());

  it('서로 다른 사진은 모두 첨부한다', async () => {
    const photos = await attach([], ['first', 'second']);

    expect(photos.urls).toEqual(['data:first', 'data:second']);
    expect(photos.error).toBe('');
  });

  it('같은 사진을 한 번에 선택하면 한 장만 첨부하고 안내한다', async () => {
    const photos = await attach([], ['same', 'same']);

    expect(photos.photos).toHaveLength(1);
    expect(photos.urls).toEqual(['data:same']);
    expect(photos.error).toBe(DUPLICATE_ERROR);
  });

  it('이미 첨부한 사진을 다시 선택하면 첨부하지 않고 안내한다', async () => {
    const photos = await attach(['data:same'], ['same']);

    expect(photos.urls).toEqual(['data:same']);
    expect(photos.error).toBe(DUPLICATE_ERROR);
  });

  it('이전에 저장한 초안의 중복 사진은 한 장만 복원한다', async () => {
    const photos = await attach(['data:same', 'data:same']);

    expect(photos.urls).toEqual(['data:same']);
  });
});
