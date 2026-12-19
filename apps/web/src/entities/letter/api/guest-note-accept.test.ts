import { HTTPError, readErrorStatus } from '@thanksletter/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { acceptGuestNote } from './guest-note-accept';

vi.mock('@/shared/api/api-client', () => ({ http: { post: vi.fn() } }));

const token = 'a'.repeat(32);
const accepted = { noteSeq: 7, senderUserSeq: 21, senderNickname: 'sender' };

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

describe('acceptGuestNote', () => {
  beforeEach(() => vi.mocked(http.post).mockReset());

  it('링크 토큰 수락 주소에 비밀번호를 전송한다.', async () => {
    replyWith(Promise.resolve({ code: 200, message: '', data: accepted }));

    await acceptGuestNote(token, 'pass1');

    expect(http.post).toHaveBeenCalledWith(`/api/guest-notes/${token}/accept`, {
      json: { password: 'pass1' },
    });
  });

  it('쪽지 번호와 보낸 사람 정보를 돌려준다.', async () => {
    replyWith(Promise.resolve({ code: 200, message: '', data: accepted }));

    await expect(acceptGuestNote(token, 'pass1')).resolves.toEqual(accepted);
  });

  it.each([403, 404, 409, 410, 429])(
    '%i 응답이면 응답 상태를 읽을 수 있는 오류가 발생한다.',
    async (status) => {
      replyWith(Promise.reject(failure(status)));

      const error: unknown = await acceptGuestNote(token, 'pass1').catch(
        (caught: unknown) => caught,
      );

      expect(readErrorStatus(error)).toBe(status);
    },
  );
});
