import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { DELETED_USER } from './note-paging';
import { trashEntry, trashQuery } from './trash-notes';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn() } }));

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse('2026-12-10T00:00:00Z');
const summary = {
  noteSeq: 8,
  senderUserSeq: 2,
  senderNickname: 'sender',
  recipientUserSeq: 3,
  recipientNickname: 'recipient',
  sent: false,
  preview: 'preview',
  receivedAt: '2026-12-01T00:00:00Z',
  trashedAt: '2026-12-05T00:00:00Z',
  permanentDeleteAt: new Date(now + 6.5 * DAY).toISOString(),
};

describe('휴지통 쪽지 조회', () => {
  it('휴지통 목록을 조회한다.', async () => {
    vi.mocked(http.get).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 200, message: '', data: [summary] }),
    } as unknown as ReturnType<typeof http.get>);

    const data = await new QueryClient().fetchInfiniteQuery(trashQuery('user'));

    const [path] = vi.mocked(http.get).mock.calls.at(-1) ?? [];
    expect(path).toBe('/api/notes/trash');
    expect(data.pages[0]).toEqual([summary]);
  });

  it('영구 삭제까지 남은 날짜를 올림해서 계산한다.', () => {
    expect(trashEntry(summary, now)).toMatchObject({
      code: '8',
      body: summary.preview,
      person: { name: summary.senderNickname, uid: '2' },
      sent: false,
      daysLeft: 7,
    });
  });

  it('남은 날짜는 최소 1일로 표시한다.', () => {
    const entry = trashEntry({ ...summary, permanentDeleteAt: new Date(now).toISOString() }, now);

    expect(entry.daysLeft).toBe(1);
  });

  it('보낸 사람이 탈퇴했으면 탈퇴한 사용자로 표시한다.', () => {
    expect(trashEntry({ ...summary, senderNickname: null }, now).person.name).toBe(DELETED_USER);
  });

  it('보낸 쪽지는 받은 사람을 표시한다.', () => {
    expect(trashEntry({ ...summary, sent: true }, now)).toMatchObject({
      person: { name: summary.recipientNickname, uid: '3' },
      sent: true,
    });
  });
});
