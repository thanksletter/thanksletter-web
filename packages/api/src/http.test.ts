import { isHTTPError } from 'ky';
import { describe, expect, it, vi } from 'vitest';

import { createHttp } from './http';

type Handler = (request: Request) => Response;

function setup(handler: Handler) {
  const calls: string[] = [];
  const onExpired = vi.fn();
  const fetchStub = (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    calls.push(`${request.method} ${new URL(request.url).pathname}`);
    return Promise.resolve(handler(request));
  };
  const http = createHttp({
    baseUrl: 'http://localhost',
    fetch: fetchStub,
    refresh: { path: '/api/auth/refresh', skipPrefix: '/api/auth/', onExpired },
  });
  return { http, calls, onExpired };
}

const unauthorized = () =>
  Response.json({ code: 401, message: '로그인이 필요합니다.' }, { status: 401 });

describe('createHttp refresh', () => {
  it('401이면 토큰을 재발급하고 같은 요청을 다시 보낸다', async () => {
    let refreshed = false;
    const { http, calls, onExpired } = setup((request) => {
      if (request.url.endsWith('/api/auth/refresh')) {
        refreshed = true;
        return new Response(null, { status: 204 });
      }
      return refreshed ? Response.json({ data: 'ok' }) : unauthorized();
    });

    await expect(http.post('/api/friends', { json: { id: 1 } }).json()).resolves.toEqual({
      data: 'ok',
    });
    expect(calls).toEqual(['POST /api/friends', 'POST /api/auth/refresh', 'POST /api/friends']);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('재발급에 실패하면 만료를 알리고 401 오류를 던진다', async () => {
    const { http, calls, onExpired } = setup(unauthorized);

    const error: unknown = await http.get('/api/users/me').catch((caught: unknown) => caught);

    expect(isHTTPError(error) && error.response.status).toBe(401);
    expect(calls).toEqual(['GET /api/users/me', 'POST /api/auth/refresh']);
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it('재발급 후 다시 보낸 요청도 401이면 만료를 알린다', async () => {
    const { http, calls, onExpired } = setup((request) =>
      request.url.endsWith('/api/auth/refresh')
        ? new Response(null, { status: 204 })
        : unauthorized(),
    );

    const error: unknown = await http.get('/api/users/me').catch((caught: unknown) => caught);

    expect(isHTTPError(error) && error.response.status).toBe(401);
    expect(calls).toEqual(['GET /api/users/me', 'POST /api/auth/refresh', 'GET /api/users/me']);
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['서버 오류', () => new Response(null, { status: 503 })],
    [
      '네트워크 오류',
      () => {
        throw new TypeError('Failed to fetch');
      },
    ],
  ])('재발급이 %s로 실패하면 만료로 처리하지 않는다', async (_, reissue) => {
    const { http, calls, onExpired } = setup((request) =>
      request.url.endsWith('/api/auth/refresh') ? reissue() : unauthorized(),
    );

    const error: unknown = await http.get('/api/users/me').catch((caught: unknown) => caught);

    expect(isHTTPError(error) && error.response.status).toBe(401);
    expect(calls).toEqual(['GET /api/users/me', 'POST /api/auth/refresh']);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('인증 API의 401은 재발급하지 않는다', async () => {
    const { http, calls } = setup(unauthorized);

    await http.post('/api/auth/logout').catch(() => null);

    expect(calls).toEqual(['POST /api/auth/logout']);
  });

  it('동시에 받은 401은 재발급을 한 번만 요청한다', async () => {
    let refreshed = false;
    const { http, calls } = setup((request) => {
      if (request.url.endsWith('/api/auth/refresh')) {
        refreshed = true;
        return new Response(null, { status: 204 });
      }
      return refreshed ? Response.json({}) : unauthorized();
    });

    await Promise.all([http.get('/api/friends'), http.get('/api/users/me')]);

    expect(calls.filter((call) => call.endsWith('/refresh'))).toHaveLength(1);
  });

  it('500 응답은 다시 보내지 않는다', async () => {
    const { http, calls } = setup(() => new Response(null, { status: 500 }));

    await http.get('/api/friends').catch(() => null);

    expect(calls).toEqual(['GET /api/friends']);
  });
});
