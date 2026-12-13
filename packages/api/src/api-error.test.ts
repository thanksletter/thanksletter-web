import { HTTPError } from 'ky';
import { describe, expect, it } from 'vitest';

import {
  DEFAULT_ERROR_MESSAGE,
  isUnauthorized,
  readErrorMessage,
  readErrorStatus,
} from './api-error';

function httpError(status: number, data?: unknown) {
  const request = new Request('http://localhost/api/test');
  const error = new HTTPError(new Response(null, { status }), request, {} as never);
  error.data = data;
  return error;
}

describe('api-error', () => {
  it('서버가 보낸 오류 문구를 읽는다', () => {
    const error = httpError(403, { code: 403, message: '탈퇴한 사용자입니다.' });
    expect(readErrorMessage(error)).toBe('탈퇴한 사용자입니다.');
  });

  it('문구가 없으면 기본 문구를 돌려준다', () => {
    expect(readErrorMessage(httpError(500))).toBe(DEFAULT_ERROR_MESSAGE);
    expect(readErrorMessage(new Error('network'))).toBe(DEFAULT_ERROR_MESSAGE);
  });

  it('응답 상태와 로그인 필요 여부를 읽는다', () => {
    expect(readErrorStatus(httpError(404))).toBe(404);
    expect(readErrorStatus(new Error('network'))).toBeNull();
    expect(isUnauthorized(httpError(401))).toBe(true);
    expect(isUnauthorized(httpError(403))).toBe(false);
  });
});
