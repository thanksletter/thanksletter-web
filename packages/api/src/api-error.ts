import { isHTTPError } from 'ky';

export const UNAUTHORIZED = 401;

export const DEFAULT_ERROR_MESSAGE = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';

type ErrorBody = { code?: unknown; message?: unknown };

export function readErrorStatus(error: unknown): number | null {
  return isHTTPError(error) ? error.response.status : null;
}

export function readErrorMessage(error: unknown): string {
  if (!isHTTPError(error)) return DEFAULT_ERROR_MESSAGE;
  const body = error.data as ErrorBody | undefined;
  return typeof body?.message === 'string' && body.message ? body.message : DEFAULT_ERROR_MESSAGE;
}

export const isUnauthorized = (error: unknown) => readErrorStatus(error) === UNAUTHORIZED;
