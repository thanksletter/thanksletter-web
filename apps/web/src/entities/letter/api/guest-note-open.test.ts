import { HTTPError, readErrorStatus } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { openGuestNote } from './guest-note-open';

vi.mock('@/shared/api/api-client', () => ({ http: { post: vi.fn() } }));

const token = 'a'.repeat(32);
const note = {
  senderNickname: 'sender',
  content: 'content',
  signature: 'sign',
  photos: [{ fileId: 'file-1', url: 'https://photo.test/1' }],
  sentAt: '2026-12-19T00:00:00Z',
  expiresAt: '2027-01-18T00:00:00Z',
};

const replyWith = (result: Promise<unknown>) =>
  vi.mocked(http.post).mockReturnValueOnce({
    json: () => result,
  } as unknown as ReturnType<typeof http.post>);

const failure = (status: number) =>
  new HTTPError(
    new Response(null, { status }),
    new Request('http://localhost'),
    {} as ConstructorParameters<typeof HTTPError>[2],
  );

describe('openGuestNote', () => {
  beforeEach(() => vi.mocked(http.post).mockReset());

  it('링크 토큰 주소에 비밀번호를 전송한다.', async () => {
    replyWith(Promise.resolve({ code: 200, message: '', data: note }));

    await openGuestNote(token, 'pass1');

    expect(http.post).toHaveBeenCalledWith(`/api/guest-notes/${token}/open`, {
      json: { password: 'pass1' },
    });
  });

  it('쪽지 내용을 돌려준다.', async () => {
    replyWith(Promise.resolve({ code: 200, message: '', data: note }));

    await expect(openGuestNote(token, 'pass1')).resolves.toEqual(note);
  });

  it.each([403, 404, 410, 429])(
    '%i 응답이면 응답 상태를 읽을 수 있는 오류가 발생한다.',
    async (status) => {
      replyWith(Promise.reject(failure(status)));

      const error: unknown = await openGuestNote(token, 'pass1').catch((caught: unknown) => caught);

      expect(readErrorStatus(error)).toBe(status);
    },
  );
});
