import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';

import { sendGuestNote } from '@/entities/letter';

import { useSendGuestNote } from './use-send-guest-note';

vi.mock('@/entities/user', () => ({ readUserSeq: () => 1 }));
vi.mock('@/entities/letter', () => ({
  clearNoteDraft: vi.fn().mockResolvedValue(undefined),
  GUEST_PASSWORD_RULE: 'rule',
  guestPasswordError: () => '',
  noteKeys: {
    drafts: (userId: string) => ['notes', userId, 'drafts'],
    sentGuestNotes: (userId: string) => ['notes', userId, 'sent-guest-notes'],
  },
  sendGuestNote: vi.fn().mockResolvedValue({ guestNoteSeq: 1, linkToken: 'token', expiresAt: '' }),
  uploadNotePhotos: vi.fn().mockResolvedValue(['file-1']),
}));

it('비회원에게 보낼 때 작성 중인 편지의 draftId를 함께 전송한다', async () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useSendGuestNote(), { wrapper });
  const input = { body: 'body', sign: 'sign', photos: ['photo'], draftId: 'draft-1' };
  const onSent = vi.fn();

  await act(() => result.current.send(input, 'pass1', onSent));

  expect(sendGuestNote).toHaveBeenCalledWith({
    content: 'body',
    signature: 'sign',
    password: 'pass1',
    fileIds: ['file-1'],
    draftId: 'draft-1',
  });
  expect(onSent).toHaveBeenCalledTimes(1);
});

it('링크를 만들면 보낸 편지함의 링크 목록을 다시 조회하게 한다.', async () => {
  const client = new QueryClient();
  const queryKey = ['notes', '1', 'sent-guest-notes'];
  client.setQueryData(queryKey, []);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useSendGuestNote(), { wrapper });
  const input = { body: 'body', sign: 'sign', photos: [], draftId: 'draft-1' };

  await act(() => result.current.send(input, null, vi.fn()));

  expect(client.getQueryState(queryKey)?.isInvalidated).toBe(true);
});
