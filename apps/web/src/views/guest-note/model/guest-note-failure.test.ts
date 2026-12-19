import { DEFAULT_ERROR_MESSAGE, HTTPError } from '@thanksletter/api';
import { describe, expect, it } from 'vitest';

import { guestNoteFailureOf, guestNoteFormMessage } from './guest-note-failure';
import { GUEST_NOTE_VIEW_TEXT } from './guest-note-text';

const failure = (status: number) =>
  new HTTPError(
    new Response(null, { status }),
    new Request('http://localhost'),
    {} as ConstructorParameters<typeof HTTPError>[2],
  );

describe('guestNoteFailureOf', () => {
  it.each([
    [403, 'wrongPassword'],
    [429, 'locked'],
    [410, 'expired'],
    [404, 'missing'],
    [400, 'missing'],
    [500, 'unknown'],
  ] as const)('%i 응답은 %s 로 구분한다.', (status, expected) => {
    expect(guestNoteFailureOf(failure(status))).toBe(expected);
  });

  it('응답 상태가 없는 오류는 unknown 으로 구분한다.', () => {
    expect(guestNoteFailureOf(new Error('network'))).toBe('unknown');
  });
});

describe('guestNoteFormMessage', () => {
  it('실패가 없으면 빈 문구를 돌려준다.', () => {
    expect(guestNoteFormMessage(null)).toBe('');
  });

  it('비밀번호가 틀리면 비밀번호 오류 문구를 돌려준다.', () => {
    expect(guestNoteFormMessage('wrongPassword')).toBe(GUEST_NOTE_VIEW_TEXT.wrongPassword);
  });

  it('열람이 잠기면 잠금 문구를 돌려준다.', () => {
    expect(guestNoteFormMessage('locked')).toBe(GUEST_NOTE_VIEW_TEXT.locked);
  });

  it('알 수 없는 실패는 기본 오류 문구를 돌려준다.', () => {
    expect(guestNoteFormMessage('unknown')).toBe(DEFAULT_ERROR_MESSAGE);
  });
});
