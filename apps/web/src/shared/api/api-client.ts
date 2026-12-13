import { createApiClient, createHttp } from '@thanksletter/api';

import { parseServerEnv } from '@/shared/config/env';

import { notifySessionExpired } from './session-expired';

const isBrowser = typeof window !== 'undefined';

const baseUrl = isBrowser
  ? window.location.origin
  : parseServerEnv(process.env).THANKSLETTER_API_URL;

export const http = createHttp({
  baseUrl,
  refresh: isBrowser
    ? { path: '/api/auth/refresh', skipPrefix: '/api/auth/', onExpired: notifySessionExpired }
    : undefined,
});

export const apiClient = createApiClient({ baseUrl, http });
