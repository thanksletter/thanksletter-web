import { HTTPError } from 'ky';
import { describe, expect, it } from 'vitest';

import { shouldRetryQuery } from './query-client';

function httpError(status: number) {
  const request = new Request('http://localhost/api/test');
  const response = new Response(null, { status });
  return new HTTPError(response, request, {} as never);
}

describe('shouldRetryQuery', () => {
  it('4xx 응답은 다시 시도하지 않는다', () => {
    expect(shouldRetryQuery(0, httpError(404))).toBe(false);
  });

  it('5xx 응답은 최대 두 번까지 다시 시도한다', () => {
    expect(shouldRetryQuery(0, httpError(503))).toBe(true);
    expect(shouldRetryQuery(2, httpError(503))).toBe(false);
  });

  it('네트워크 오류는 다시 시도한다', () => {
    expect(shouldRetryQuery(0, new TypeError('Failed to fetch'))).toBe(true);
  });
});
