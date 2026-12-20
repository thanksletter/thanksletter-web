import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearDraft, handOffDraft, readDraft, saveDraft } from '@/entities/letter';

import { useLocalDraft } from './use-local-draft';

vi.mock('@/entities/user', () => ({ readUserSeq: () => 3 }));
vi.mock('@/entities/letter', () => ({
  clearDraft: vi.fn(),
  handOffDraft: vi.fn(),
  readDraft: vi.fn(() => null),
  saveDraft: vi.fn(),
}));

const draft = { draftId: 'draft-1', recipient: null, body: '본문' };

describe('useLocalDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('변경된 내용을 잠시 뒤 이 기기에 저장한다.', () => {
    renderHook(() => useLocalDraft(draft, true, false));

    vi.advanceTimersByTime(1000);

    expect(saveDraft).toHaveBeenCalledWith(draft);
  });

  it('변경이 없으면 이 기기에 저장하지 않는다.', () => {
    renderHook(() => useLocalDraft(draft, false, false));

    vi.advanceTimersByTime(1000);

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('멈춘 뒤에는 이 기기에 저장하지 않는다.', () => {
    const { result } = renderHook(() => useLocalDraft(draft, true, false));

    result.current.stop();
    vi.advanceTimersByTime(1000);
    window.dispatchEvent(new Event('pagehide'));

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('페이지를 떠날 때 즉시 이 기기에 저장한다.', () => {
    renderHook(() => useLocalDraft(draft, true, false));

    window.dispatchEvent(new Event('pagehide'));

    expect(saveDraft).toHaveBeenCalledWith(draft);
  });

  it('본문을 모두 삭제하면 이 기기에 저장한 이전 본문을 빈 내용으로 변경한다.', () => {
    const empty = { ...draft, body: '' };
    vi.mocked(readDraft).mockReturnValueOnce(draft);
    const { rerender } = renderHook(
      ({ current, changed }) => useLocalDraft(current, changed, false),
      { initialProps: { current: draft, changed: true } },
    );
    rerender({ current: empty, changed: false });

    vi.advanceTimersByTime(1000);

    expect(handOffDraft).toHaveBeenCalledWith(empty);
  });

  it('불러온 임시 저장과 내용이 같아지면 이 기기에 저장한 내용을 삭제한다.', () => {
    vi.mocked(readDraft).mockReturnValueOnce({ ...draft, body: '수정한 본문' });
    const { rerender } = renderHook(({ changed }) => useLocalDraft(draft, changed, true), {
      initialProps: { changed: true },
    });
    rerender({ changed: false });

    vi.advanceTimersByTime(1000);

    expect(clearDraft).toHaveBeenCalledTimes(1);
  });

  it('이 기기에 저장한 다른 편지는 삭제하지 않는다.', () => {
    vi.mocked(readDraft).mockReturnValueOnce({ ...draft, draftId: 'draft-2' });
    const { rerender } = renderHook(({ changed }) => useLocalDraft(draft, changed, true), {
      initialProps: { changed: true },
    });
    rerender({ changed: false });

    vi.advanceTimersByTime(1000);

    expect(clearDraft).not.toHaveBeenCalled();
    expect(handOffDraft).not.toHaveBeenCalled();
  });

  it('이 화면에서 수정하지 않았으면 다른 탭에서 저장한 내용을 삭제하지 않는다.', () => {
    renderHook(() => useLocalDraft(draft, false, true));

    window.dispatchEvent(new Event('pagehide'));

    expect(clearDraft).not.toHaveBeenCalled();
    expect(handOffDraft).not.toHaveBeenCalled();
  });
});
