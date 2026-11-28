import { createApiClient, createHttp } from '@thanksletter/api';

import { parseServerEnv } from '@/shared/config/env';

const baseUrl =
  typeof window === 'undefined'
    ? parseServerEnv(process.env).THANKSLETTER_API_URL
    : window.location.origin;

export const http = createHttp({ baseUrl });

export const apiClient = createApiClient({ baseUrl, http });
