import ky, { type AfterResponseHook, type KyInstance, type Options } from 'ky';

import { UNAUTHORIZED } from './api-error';

export type RefreshOptions = {
  path: string;
  skipPrefix: string;
  onExpired: () => void;
};

export type HttpOptions = {
  baseUrl?: string;
  headers?: Options['headers'];
  hooks?: Options['hooks'];
  fetch?: Options['fetch'];
  refresh?: RefreshOptions;
};

type ReissueResult = 'reissued' | 'expired' | 'unavailable';

function createRefreshHook(
  { path, skipPrefix, onExpired }: RefreshOptions,
  baseUrl: string | undefined,
  fetchImpl: Options['fetch'],
): AfterResponseHook {
  let pending: Promise<ReissueResult> | null = null;

  const reissue = () => {
    pending ??= ky
      .post(path, { baseUrl, fetch: fetchImpl, retry: 0, throwHttpErrors: false })
      .then(({ ok, status }): ReissueResult => {
        if (ok) return 'reissued';
        return status === UNAUTHORIZED ? 'expired' : 'unavailable';
      })
      .catch((): ReissueResult => 'unavailable')
      .finally(() => {
        pending = null;
      });
    return pending;
  };

  return async ({ request, response, retryCount }) => {
    if (response.status !== UNAUTHORIZED) return;
    if (new URL(request.url).pathname.startsWith(skipPrefix)) return;
    if (retryCount === 0) {
      const result = await reissue();
      if (result === 'reissued') return ky.retry({ code: 'TOKEN_REFRESHED', delay: 0 });
      if (result === 'unavailable') return;
    }
    onExpired();
  };
}

export function createHttp({
  baseUrl,
  headers,
  hooks,
  fetch,
  refresh,
}: HttpOptions = {}): KyInstance {
  const afterResponse = [
    ...(hooks?.afterResponse ?? []),
    ...(refresh ? [createRefreshHook(refresh, baseUrl, fetch)] : []),
  ];
  return ky.create({
    baseUrl,
    headers,
    hooks: { ...hooks, afterResponse },
    fetch,
    timeout: 15_000,
    retry: { limit: refresh ? 1 : 0, methods: [] },
  });
}
