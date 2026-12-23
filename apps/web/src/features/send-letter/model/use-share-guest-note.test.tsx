import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GUEST_NOTE_TEXT } from './guest-note-text';
import { useShareGuestNote } from './use-share-guest-note';

const mocks = vi.hoisted(() => ({
  copyLink: vi.fn<(link: string) => Promise<boolean>>(),
  toast: { show: vi.fn(), hide: vi.fn() },
}));

vi.mock('@/shared/lib/clipboard', () => ({ copyLink: mocks.copyLink }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => mocks.toast }));

const link = 'https://thanksletter.test/guest?token=guest-token';
const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
const share = vi.fn<(data: ShareData) => Promise<void>>();

async function shareLink() {
  const { result } = renderHook(() => useShareGuestNote());
  await act(() => result.current(link));
}

describe('링크 편지 공유', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.copyLink.mockResolvedValue(true);
    share.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
  });

  afterEach(() => {
    if (originalShare) Object.defineProperty(navigator, 'share', originalShare);
    else Reflect.deleteProperty(navigator, 'share');
  });

  it('공유를 지원하면 제목과 링크만 넘기고 복사하지 않는다', async () => {
    await shareLink();

    expect(share).toHaveBeenCalledWith({ title: GUEST_NOTE_TEXT.shareTitle, url: link });
    expect(mocks.copyLink).not.toHaveBeenCalled();
  });

  it.each(['AbortError', 'InvalidStateError'])(
    '공유가 %s로 실패하면 복사도 토스트도 하지 않는다',
    async (name) => {
      share.mockRejectedValue(new DOMException('', name));

      await shareLink();

      expect(mocks.copyLink).not.toHaveBeenCalled();
      expect(mocks.toast.show).not.toHaveBeenCalled();
    },
  );

  it('공유가 취소나 중복이 아닌 이유로 실패하면 링크를 복사한다', async () => {
    share.mockRejectedValue(new DOMException('', 'NotAllowedError'));

    await shareLink();

    expect(mocks.copyLink).toHaveBeenCalledWith(link);
    expect(mocks.toast.show).toHaveBeenCalledWith(GUEST_NOTE_TEXT.linkCopied);
  });

  it('공유를 지원하지 않으면 링크를 복사한다', async () => {
    Reflect.deleteProperty(navigator, 'share');

    await shareLink();

    expect(mocks.copyLink).toHaveBeenCalledWith(link);
    expect(mocks.toast.show).toHaveBeenCalledWith(GUEST_NOTE_TEXT.linkCopied);
  });
});
