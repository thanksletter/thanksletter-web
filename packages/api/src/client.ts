import type { KyInstance } from 'ky';
import createClient from 'openapi-fetch';

import type { paths } from './schema.gen';

export type ApiClientOptions = {
  baseUrl: string;
  http: KyInstance;
};

export function createApiClient({ baseUrl, http }: ApiClientOptions) {
  return createClient<paths>({
    baseUrl,
    fetch: (request) => http(request),
  });
}

export type ApiClient = ReturnType<typeof createApiClient>;
