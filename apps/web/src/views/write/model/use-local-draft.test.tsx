import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearDraft, type Draft, handOffDraft, readDraft, saveDraft } from '@/entities/letter';

import { useLocalDraft } from './use-local-draft';

vi.mock('@/entities/user', () => ({ readUserSeq: () => 3 }));
vi.mock('@/entities/letter', () => ({
  clearDraft: vi.fn(),
  handOffDraft: vi.fn(),
  readDraft: vi.fn(() => null),
  saveDraft: vi.fn(),
}));

const draft = { draftId: 'draft-1', recipient: null, body: '본문' };

let stored: Draft | null = null;

describe('useLocalDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    stored = null;
    vi.mocked(readDraft).mockImplementation(() => stored);
    vi.mocked(saveDraft).mockImplementation((next) => {
      stored = next;
      return true;
    });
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

  function editAndRevert(reverted: Draft, fromServer: boolean) {
    const edited: Draft = { ...draft, body: '수정한 본문' };
    const { rerender } = renderHook(
      ({ current, changed }) => useLocalDraft(current, changed, fromServer),
      { initialProps: { current: edited, changed: true } },
    );
    vi.advanceTimersByTime(1000);
    return () => {
      rerender({ current: reverted, changed: false });
      vi.advanceTimersByTime(1000);
    };
  }

  it('본문을 모두 삭제하면 이 기기에 저장한 이전 본문을 빈 내용으로 변경한다.', () => {
    const empty = { ...draft, body: '' };

    editAndRevert(empty, false)();

    expect(handOffDraft).toHaveBeenCalledWith(empty);
  });

  it('불러온 임시 저장과 내용이 같아지면 이 기기에 저장한 내용을 삭제한다.', () => {
    editAndRevert(draft, true)();

    expect(clearDraft).toHaveBeenCalledTimes(1);
  });

  it('수정 후 원래 내용으로 되돌려도 다른 탭에서 저장한 내용은 삭제하지 않는다.', () => {
    const revert = editAndRevert(draft, true);
    stored = { ...draft, body: '다른 탭의 본문' };

    revert();
    window.dispatchEvent(new Event('pagehide'));

    expect(clearDraft).not.toHaveBeenCalled();
    expect(stored.body).toBe('다른 탭의 본문');
  });

  it('원래 내용으로 되돌린 뒤 다른 탭에서 저장한 내용은 삭제하지 않는다.', () => {
    editAndRevert(draft, true)();
    vi.mocked(clearDraft).mockClear();
    stored = { ...draft, body: '다른 탭의 본문' };

    window.dispatchEvent(new Event('pagehide'));

    expect(clearDraft).not.toHaveBeenCalled();
  });

  it('이 화면에서 수정하지 않았으면 다른 탭에서 저장한 내용을 삭제하지 않는다.', () => {
    renderHook(() => useLocalDraft(draft, false, true));

    window.dispatchEvent(new Event('pagehide'));

    expect(clearDraft).not.toHaveBeenCalled();
    expect(handOffDraft).not.toHaveBeenCalled();
  });

  it('이어 쓰던 본문을 첫 저장 전에 모두 삭제하고 떠나면 빈 내용으로 변경한다.', () => {
    stored = draft;
    const empty = { ...draft, body: '' };
    const { rerender } = renderHook(
      ({ current, changed }) => useLocalDraft(current, changed, false),
      { initialProps: { current: draft, changed: true } },
    );

    rerender({ current: empty, changed: false });
    window.dispatchEvent(new Event('pagehide'));

    expect(saveDraft).not.toHaveBeenCalled();
    expect(handOffDraft).toHaveBeenCalledWith(empty);
  });

  it('저장에 실패한 뒤 원래 내용으로 되돌려도 남아 있던 다른 초안은 삭제하지 않는다.', () => {
    stored = { ...draft, draftId: 'draft-2', body: '다른 편지' };
    vi.mocked(saveDraft).mockReturnValue(false);

    editAndRevert(draft, true)();
    window.dispatchEvent(new Event('pagehide'));

    expect(clearDraft).not.toHaveBeenCalled();
    expect(stored.draftId).toBe('draft-2');
  });
});
