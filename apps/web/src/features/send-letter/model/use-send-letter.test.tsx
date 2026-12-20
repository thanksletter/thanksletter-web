import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RECIPIENT_ERROR, sendNote, uploadNotePhotos } from '@/entities/letter';

import { useSendLetter } from './use-send-letter';

vi.mock('@thanksletter/api', () => ({ readErrorMessage: () => 'server error' }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'user', readUserSeq: () => 1 }));
vi.mock('@/entities/letter', () => ({
  noteKeys: {
    box: (userId: string, box: string) => ['notes', userId, box],
    drafts: (userId: string) => ['notes', userId, 'drafts'],
  },
  RECIPIENT_ERROR: 'recipient error',
  recipientSeqOf: (uid?: string) => (uid && /^\d+$/.test(uid) ? Number(uid) : null),
  sendNote: vi.fn(),
  uploadNotePhotos: vi.fn(),
}));

const input = (uid: string) => ({
  sign: 'sign',
  to: { name: 'name', uid },
  body: 'body',
  photos: ['photo'],
  draftId: 'draft-1',
});

function setup() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  return renderHook(() => useSendLetter(true), { wrapper }).result;
}

describe('useSendLetter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(uploadNotePhotos).mockResolvedValue(['file-1']);
    vi.mocked(sendNote).mockResolvedValue(31);
  });

  it('사진을 올린 뒤 파일 번호와 함께 쪽지를 보낸다', async () => {
    const result = setup();
    const onSent = vi.fn();

    await act(() => result.current.send(input('4'), onSent));

    expect(uploadNotePhotos).toHaveBeenCalledWith(['photo'], undefined);
    expect(sendNote).toHaveBeenCalledWith({
      recipientUserSeq: 4,
      content: 'body',
      signature: 'sign',
      fileIds: ['file-1'],
      draftId: 'draft-1',
    });
    expect(onSent).toHaveBeenCalled();
    expect(result.current.sentName).toBe(input('4').to.name);
    expect(result.current.confirmOpen).toBe(false);
  });

  it('받는 사람 번호를 알 수 없으면 보내지 않고 오류를 보여 준다', async () => {
    const result = setup();
    const onSent = vi.fn();

    await act(() => result.current.send(input('doyun.kim'), onSent));

    expect(sendNote).not.toHaveBeenCalled();
    expect(onSent).not.toHaveBeenCalled();
    expect(result.current.sendError).toBe(RECIPIENT_ERROR);
  });

  it('서버 요청이 실패하면 서버 오류 문구를 보여 주고 창을 닫지 않는다', async () => {
    vi.mocked(sendNote).mockRejectedValueOnce(Object.assign(new Error('x'), { response: {} }));
    const result = setup();

    await act(() => result.current.send(input('4'), vi.fn()));

    expect(result.current.sendError).toBe('server error');
    expect(result.current.sending).toBe(false);
    expect(result.current.confirmOpen).toBe(true);
  });
});
