import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveDraft } from '@/entities/letter';

import { useLocalDraft } from './use-local-draft';

vi.mock('@/entities/user', () => ({ readUserSeq: () => 3 }));
vi.mock('@/entities/letter', () => ({ saveDraft: vi.fn() }));

const draft = { recipient: null, body: '본문' };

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
    renderHook(() => useLocalDraft(draft, true));

    vi.advanceTimersByTime(1000);

    expect(saveDraft).toHaveBeenCalledWith(draft);
  });

  it('변경이 없으면 이 기기에 저장하지 않는다.', () => {
    renderHook(() => useLocalDraft(draft, false));

    vi.advanceTimersByTime(1000);

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('멈춘 뒤에는 이 기기에 저장하지 않는다.', () => {
    const { result } = renderHook(() => useLocalDraft(draft, true));

    result.current.stop();
    vi.advanceTimersByTime(1000);
    window.dispatchEvent(new Event('pagehide'));

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('페이지를 떠날 때 즉시 이 기기에 저장한다.', () => {
    renderHook(() => useLocalDraft(draft, true));

    window.dispatchEvent(new Event('pagehide'));

    expect(saveDraft).toHaveBeenCalledWith(draft);
  });
});
