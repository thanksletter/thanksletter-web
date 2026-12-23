import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { deleteSentGuestNote, sentGuestNoteQuery } from './guest-note-sent';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), delete: vi.fn() } }));

const noteOf = (guestNoteSeq: number) => ({
  guestNoteSeq,
  linkToken: `token-${guestNoteSeq}`,
  preview: 'preview',
  sentAt: '2026-12-23T11:00:00Z',
  expiresAt: '2027-01-22T11:00:00Z',
});
const respond = (data: unknown) =>
  vi.mocked(http.get).mockReturnValueOnce({
    json: () => Promise.resolve({ code: 200, message: '', data }),
  } as unknown as ReturnType<typeof http.get>);

describe('링크로 보낸 편지', () => {
  beforeEach(() => vi.clearAllMocks());

  it('한 페이지가 가득 차면 마지막 편지 번호 다음부터 이어 조회한다.', async () => {
    const first = Array.from({ length: 20 }, (_, index) => noteOf(40 - index));
    respond(first);
    respond([noteOf(20)]);

    const data = await new QueryClient().fetchInfiniteQuery({
      ...sentGuestNoteQuery('3'),
      pages: 2,
    });

    expect(data.pages).toEqual([first, [noteOf(20)]]);
    expect(vi.mocked(http.get).mock.calls).toEqual([
      ['/api/guest-notes/sent', expect.objectContaining({ searchParams: { limit: 20 } })],
      [
        '/api/guest-notes/sent',
        expect.objectContaining({ searchParams: { limit: 20, index: 21 } }),
      ],
    ]);
  });

  it('편지 번호로 삭제를 요청한다.', async () => {
    await deleteSentGuestNote(9);

    expect(http.delete).toHaveBeenCalledWith('/api/guest-notes/sent/9');
  });
});
