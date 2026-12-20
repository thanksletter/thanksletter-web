import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import {
  fetchReceivedLetter,
  receivedLetter,
  receivedQuery,
  receivedSeqsFrom,
  unreadCountQuery,
} from './received-notes';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn() } }));

const summary = {
  noteSeq: 25,
  senderUserSeq: 3,
  senderNickname: '민서',
  receivedAt: '2026-12-10T11:00:00Z',
  preview: '감사',
  hasPhoto: false,
  status: 'UNREAD' as const,
};

function respond(data: unknown) {
  vi.mocked(http.get).mockReturnValueOnce({
    json: () => Promise.resolve({ code: 200, message: '', data }),
  } as unknown as ReturnType<typeof http.get>);
}

describe('받은 쪽지 조회', () => {
  it('다음 목록을 이전 목록의 마지막 쪽지 번호부터 조회한다.', async () => {
    const client = new QueryClient();
    respond(Array.from({ length: 20 }, (_, i) => ({ ...summary, noteSeq: 25 - i })));
    respond([]);

    await client.fetchInfiniteQuery({ ...receivedQuery('user'), pages: 2 });

    const [path, options] = vi.mocked(http.get).mock.calls.at(-1) ?? [];
    expect(path).toBe('/api/notes/received');
    expect(options).toMatchObject({ searchParams: { limit: 20, index: 6 } });
  });

  it('안 읽은 쪽지 개수를 전체 기준으로 조회하고 받은 쪽지 목록과 함께 갱신한다.', async () => {
    const client = new QueryClient();
    respond({ unreadCount: 32 });

    const count = await client.fetchQuery(unreadCountQuery('user'));
    await client.invalidateQueries({ queryKey: receivedQuery('user').queryKey });

    expect(count).toBe(32);
    expect(vi.mocked(http.get).mock.calls.at(-1)?.[0]).toBe('/api/notes/received/unread/count');
    expect(client.getQueryState(unreadCountQuery('user').queryKey)?.isInvalidated).toBe(true);
  });

  it('오래된 미열람 쪽지를 지난 편지에 안 읽음으로 표시한다.', () => {
    expect(receivedLetter(summary)).toMatchObject({ status: 'unread', fresh: false });
  });

  it('열람한 쪽지의 본문과 서명, 사진을 상세 응답에서 읽는다.', async () => {
    const detail = {
      ...summary,
      content: '감사합니다',
      signature: '민서',
      photos: [{ fileId: 'photo', url: '/photo' }],
      readAt: null,
    };
    respond(detail);

    const letter = await fetchReceivedLetter('25', '지민', new AbortController().signal);

    expect(letter).toMatchObject({
      body: detail.content,
      sign: detail.signature,
      photos: [detail.photos[0]?.url],
    });
  });
});

describe('보낸 사람별 받은 쪽지 번호 조회', () => {
  it('모든 쪽지를 끝까지 읽어 해당 보낸 사람의 쪽지 번호만 돌려준다.', async () => {
    vi.mocked(http.get).mockClear();
    respond(
      Array.from({ length: 50 }, (_, i) => ({
        ...summary,
        noteSeq: 100 - i,
        senderUserSeq: i % 2 === 0 ? 3 : 7,
      })),
    );
    respond([{ ...summary, noteSeq: 40, senderUserSeq: 3 }]);

    const seqs = await receivedSeqsFrom('3');

    expect(seqs).toHaveLength(26);
    expect(seqs).toContain(40);
    expect(seqs).not.toContain(99);
    const [, options] = vi.mocked(http.get).mock.calls.at(-1) ?? [];
    expect(options).toMatchObject({ searchParams: { limit: 50, index: 51 } });
  });
});
