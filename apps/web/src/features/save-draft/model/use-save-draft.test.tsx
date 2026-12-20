import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveNoteDraft } from '@/entities/letter';

import { useSaveDraft } from './use-save-draft';

vi.mock('@/entities/user', () => ({ readUserSeq: () => 3 }));
vi.mock('@/entities/letter', () => ({
  saveNoteDraft: vi.fn(),
  noteKeys: { drafts: (userId: string) => ['notes', userId, 'drafts'] },
}));

const draft = { draftId: 'draft-1', recipient: null, body: 'body' };

function setup() {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { ...renderHook(() => useSaveDraft(), { wrapper }), invalidate };
}

describe('useSaveDraft', () => {
  beforeEach(() => vi.clearAllMocks());

  it('임시 저장에 성공하면 성공을 알리고 임시 저장 목록을 다시 불러온다.', async () => {
    const { result, invalidate } = setup();

    let saved = false;
    await act(async () => {
      saved = await result.current.save(draft);
    });

    expect(saved).toBe(true);
    expect(saveNoteDraft).toHaveBeenCalledWith(draft);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notes', '3', 'drafts'] });
  });

  it('임시 저장에 실패하면 실패를 알리고 오류 문구를 남긴다.', async () => {
    vi.mocked(saveNoteDraft).mockRejectedValueOnce(new Error('저장 실패'));
    const { result, invalidate } = setup();

    let saved = true;
    await act(async () => {
      saved = await result.current.save(draft);
    });

    expect(saved).toBe(false);
    expect(result.current.error).toBe('저장 실패');
    expect(invalidate).not.toHaveBeenCalled();
  });

  it('오류 문구를 지울 수 있다.', async () => {
    vi.mocked(saveNoteDraft).mockRejectedValueOnce(new Error('저장 실패'));
    const { result } = setup();
    await act(async () => {
      await result.current.save(draft);
    });

    act(() => result.current.resetError());

    expect(result.current.error).toBe('');
  });
});
