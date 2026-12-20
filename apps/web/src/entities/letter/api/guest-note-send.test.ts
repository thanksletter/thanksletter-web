import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';

import { GUEST_PASSWORD_RULE, guestPasswordError, sendGuestNote } from './guest-note-send';

vi.mock('@/shared/api/api-client', () => ({ http: { post: vi.fn() } }));

const input = { content: 'content', signature: 'sign', password: 'pass1', fileIds: ['file-1'] };

describe('sendGuestNote', () => {
  beforeEach(() => vi.mocked(http.post).mockReset());

  it('쪽지 내용과 비밀번호를 비회원 쪽지 주소로 전송한다.', async () => {
    vi.mocked(http.post).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 201, message: '', data: {} }),
    } as unknown as ReturnType<typeof http.post>);

    await sendGuestNote(input);

    expect(http.post).toHaveBeenCalledWith('/api/guest-notes', { json: input });
  });

  it('링크 토큰과 만료 시각을 돌려준다.', async () => {
    const data = { guestNoteSeq: 5, linkToken: 'token-5', expiresAt: '2027-01-18T00:00:00Z' };
    vi.mocked(http.post).mockReturnValueOnce({
      json: () => Promise.resolve({ code: 201, message: '', data }),
    } as unknown as ReturnType<typeof http.post>);

    await expect(sendGuestNote(input)).resolves.toEqual(data);
  });

  it('서버 오류가 발생하면 그대로 전달한다.', async () => {
    const failure = new Error('server rejected');
    vi.mocked(http.post).mockReturnValueOnce({
      json: () => Promise.reject(failure),
    } as unknown as ReturnType<typeof http.post>);

    await expect(sendGuestNote(input)).rejects.toBe(failure);
  });
});

describe('guestPasswordError', () => {
  it.each(['abcd', 'a'.repeat(20), '한글비번12'])('%s 는 허용한다.', (password) => {
    expect(guestPasswordError(password)).toBe('');
  });

  it.each(['', 'abc', 'a'.repeat(21), 'ab cd', ' abcd', 'abcd\t'])(
    '%j 는 비밀번호 규칙 문구를 돌려준다.',
    (password) => {
      expect(guestPasswordError(password)).toBe(GUEST_PASSWORD_RULE);
    },
  );
});

describe('비밀번호 글자 수', () => {
  it('이모지를 한 글자로 계산한다.', () => {
    expect(guestPasswordError('😀'.repeat(20))).toBe('');
    expect(guestPasswordError('😀'.repeat(3))).toBe(GUEST_PASSWORD_RULE);
    expect(guestPasswordError('😀'.repeat(21))).toBe(GUEST_PASSWORD_RULE);
  });
});
