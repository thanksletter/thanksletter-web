import ky, { type KyInstance, type Options } from 'ky';

export type HttpOptions = {
  baseUrl?: string;
  headers?: Options['headers'];
  hooks?: Options['hooks'];
  fetch?: Options['fetch'];
};

export function createHttp({ baseUrl, headers, hooks, fetch }: HttpOptions = {}): KyInstance {
  return ky.create({
    baseUrl,
    headers,
    hooks,
    fetch,
    timeout: 15_000,
    retry: 0,
  });
}
