import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUser } from '@/entities/user';
import { finishDraft, reopenDraft } from '@/features/save-draft';

import { currentLayer } from './history-layer';
import { readInitialState } from './initial-state';
import { useComposerSteps } from './use-composer-steps';

const mount = (body = '본문') =>
  renderHook(() => useComposerSteps({ ...readInitialState(null), body }));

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

describe('보내기 확인 창 새로고침', () => {
  it('열려 있던 확인 창만 다시 연다', () => {
    saveUser('가람', 1);
    finishDraft({ draftId: 'draft', recipient: { name: '나래', uid: '2' }, body: '본문' });
    expect(readInitialState(null).confirm).toBe(true);

    reopenDraft();

    expect(readInitialState(null)).toMatchObject({ confirm: false, body: '본문' });
  });
});
