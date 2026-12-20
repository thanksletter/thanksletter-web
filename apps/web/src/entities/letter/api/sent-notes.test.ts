import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { DELETED_USER } from './note-paging';
import { fetchSentLetter, sentLetter, sentQuery } from './sent-notes';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn() } }));

const summary = {
  noteSeq: 9,
  recipientUserSeq: 4,
  recipientNickname: 'recipient',
  preview: 'preview',
  sentAt: '2026-12-10T11:00:00Z',
  readAt: null,
};

describe('보낸 쪽지 조회', () => {
  it('보낸 쪽지 목록을 조회한다.', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 200, message: '', data: [summary] }),
    } as unknown as ReturnType<typeof http.get>);

    const data = await new QueryClient().fetchInfiniteQuery(sentQuery('user'));

    const [path, options] = vi.mocked(http.get).mock.calls.at(-1) ?? [];
    expect(path).toBe('/api/notes/sent');
    expect(options).toMatchObject({ searchParams: { limit: 20 } });
    expect(data.pages[0]).toEqual([summary]);
  });

  it('읽은 시각이 없으면 안 읽음으로 표시한다.', () => {
    expect(sentLetter(summary, 'me')).toMatchObject({
      code: '9',
      status: 'unread',
      body: summary.preview,
      to: { name: summary.recipientNickname, uid: '4' },
      from: { name: 'me', self: true },
    });
  });

  it('읽은 시각이 있으면 읽음으로 표시한다.', () => {
    const letter = sentLetter({ ...summary, readAt: '2026-12-11T01:00:00Z' }, 'me');

    expect(letter.status).toBe('read');
    expect(letter.readAt).toBeTruthy();
  });

  it('받는 사람이 탈퇴했으면 탈퇴한 사용자로 표시한다.', () => {
    expect(sentLetter({ ...summary, recipientNickname: null }, 'me').to.name).toBe(DELETED_USER);
  });

  it('보낸 쪽지 상세를 조회해 본문, 서명, 사진을 편지로 변환한다.', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () =>
        Promise.resolve({
          code: 200,
          message: '',
          data: {
            noteSeq: 9,
            recipientUserSeq: 4,
            recipientNickname: 'recipient',
            content: 'full body',
            signature: 'sign',
            photos: [{ fileId: 'f1', url: 'https://photo/1' }],
            sentAt: '2026-12-10T11:00:00Z',
            readAt: '2026-12-11T01:00:00Z',
          },
        }),
    } as unknown as ReturnType<typeof http.get>);

    const letter = await fetchSentLetter('9', 'me', new AbortController().signal);

    const [path] = vi.mocked(http.get).mock.calls.at(-1) ?? [];
    expect(path).toBe('/api/notes/sent/9');
    expect(letter).toMatchObject({
      code: '9',
      body: 'full body',
      sign: 'sign',
      photos: ['https://photo/1'],
      status: 'read',
      to: { name: 'recipient', uid: '4' },
    });
  });
});
