import { isHTTPError } from 'ky';
import { describe, expect, it } from 'vitest';

import { createApiClient } from './client';
import { createHttp } from './http';

function clientWith(response: () => Response) {
  const http = createHttp({ fetch: () => Promise.resolve(response()) });
  const api = createApiClient({ baseUrl: 'http://localhost', http });
  return api as unknown as {
    GET: (path: string) => Promise<{ data?: unknown; response: Response }>;
  };
}

describe('createApiClient', () => {
  it('2xx 응답은 data로 돌려준다', async () => {
    const api = clientWith(() => Response.json({ data: { id: 1 } }));
    const { data } = await api.GET('/api/test');
    expect(data).toEqual({ data: { id: 1 } });
  });

  it('2xx가 아닌 응답은 HTTPError를 던진다', async () => {
    const api = clientWith(() => Response.json({ message: 'not found' }, { status: 404 }));
    const error: unknown = await api.GET('/api/test').catch((caught: unknown) => caught);
    expect(isHTTPError(error)).toBe(true);
    expect(isHTTPError(error) && error.data).toEqual({ message: 'not found' });
  });
});
