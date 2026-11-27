import 'server-only';

import { createApiClient, createHttp } from '@thanksletter/api';

import { parseServerEnv } from '@/shared/config/env';

const { THANKSLETTER_API_URL } = parseServerEnv(process.env);

export const httpServer = createHttp({ baseUrl: THANKSLETTER_API_URL });

export const apiServer = createApiClient({ baseUrl: THANKSLETTER_API_URL, http: httpServer });
