import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readDraft, saveDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { useStartWriting } from './use-start-writing';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

describe('useStartWriting', () => {
  beforeEach(() => {
    localStorage.clear();
    push.mockClear();
  });

  it('쓰던 편지가 있으면 덮어쓰지 않고 작성 화면으로 이동한다.', () => {
    saveUser('채원', 7);
    const writing = {
      draftId: 'old-draft',
      recipient: { name: '민서', uid: '3' },
      body: '쓰던 편지',
    };
    saveDraft(writing);

    renderHook(() => useStartWriting()).result.current();

    expect(readDraft()).toMatchObject(writing);
    expect(push).toHaveBeenCalledWith(routes.write);
  });

  it('내용이 없는 초안만 있으면 새 편지로 시작한다.', () => {
    saveUser('채원', 7);
    saveDraft({ draftId: 'old-draft', recipient: { name: '민서', uid: '3' }, body: ' ' });

    renderHook(() => useStartWriting()).result.current();

    const draft = readDraft();
    expect(draft).toMatchObject({ recipient: null, body: '', handoff: true });
    expect(draft?.draftId).toBeUndefined();
  });
});
