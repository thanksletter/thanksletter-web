import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { currentLayer } from './history-layer';
import { readInitialState } from './initial-state';
import { useComposerSteps } from './use-composer-steps';

const mount = (body = '본문') =>
  renderHook(() => useComposerSteps({ ...readInitialState(), body }));

describe('useComposerSteps 새로고침', () => {
  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, '', '/write');
  });

  it('미리보기를 유지하고 한 번에 닫는다', async () => {
    const before = mount();
    act(() => before.result.current.openPreview());
    before.unmount();
    const { result } = mount();
    expect(result.current.preview).toBe(true);
    const popped = vi.fn();
    window.addEventListener('popstate', popped, { once: true });

    act(() => result.current.closePreview());

    await waitFor(() => expect(popped).toHaveBeenCalledOnce());
    expect(currentLayer()).toBeUndefined();
  });

  it('받는 사람 단계를 유지한다', () => {
    const before = mount();
    act(() => before.result.current.enterRecipient());
    before.unmount();

    expect(mount().result.current.step).toBe('recipient');
  });

  it('본문이 없으면 남은 단계를 지우고 본문부터 시작한다', () => {
    const before = mount();
    act(() => before.result.current.enterRecipient());
    before.unmount();

    expect(mount('').result.current.step).toBe('body');
    expect(currentLayer()).toBeUndefined();
  });
});
