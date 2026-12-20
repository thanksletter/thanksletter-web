import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { copyLink } from '@/shared/lib/clipboard';

import { useShareLink } from './use-share-link';

vi.mock('@/shared/lib/clipboard', () => ({ copyLink: vi.fn(() => Promise.resolve(true)) }));

describe('useShareLink', () => {
  it('링크가 닫혀 있으면 복사하지 않고 여는 방법을 안내한다', async () => {
    const notify = vi.fn();
    const target = { paper: null, group: null, shareToken: 'token', owner: true, closed: true };
    const { result } = renderHook(() => useShareLink(target, notify));

    await act(() => Promise.resolve(result.current.copy()));

    expect(copyLink).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith(
      '공유 링크가 닫혀 있어요. 롤링 페이퍼 설정에서 링크를 열어 주세요.',
    );
  });

  it('링크 상태를 확인하는 동안에는 복사하지 않고 안내한다', async () => {
    vi.mocked(copyLink).mockClear();
    const notify = vi.fn();
    const target = { paper: null, group: null, shareToken: 'token', checking: true };
    const { result } = renderHook(() => useShareLink(target, notify));

    await act(() => Promise.resolve(result.current.copy()));

    expect(copyLink).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith('링크 상태를 확인하고 있어요. 잠시 후 다시 눌러 주세요.');
  });
});
