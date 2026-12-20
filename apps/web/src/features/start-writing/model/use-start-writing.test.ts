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

  it('임시 저장 편지가 있어도 새 편지로 시작한다.', () => {
    saveUser('채원', 7);
    saveDraft({ draftId: 'old-draft', recipient: { name: '민서', uid: '3' }, body: '쓰던 편지' });

    renderHook(() => useStartWriting()).result.current();

    const draft = readDraft();
    expect(draft).toMatchObject({ recipient: null, body: '', handoff: true });
    expect(draft?.draftId).toBeUndefined();
    expect(push).toHaveBeenCalledWith(routes.write);
  });
});
