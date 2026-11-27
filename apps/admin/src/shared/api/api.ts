import { createApiClient, createHttp } from '@thanksletter/api';

import { env } from '@/shared/config/env';

export const http = createHttp({ baseUrl: env.VITE_THANKSLETTER_API_URL || '/' });

export const apiClient = createApiClient({ baseUrl: env.VITE_THANKSLETTER_API_URL, http });
