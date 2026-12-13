import { QueryClient } from '@tanstack/react-query';
import { isHTTPError } from 'ky';

const MAX_RETRIES = 2;

export function shouldRetryQuery(failureCount: number, error: unknown) {
  if (failureCount >= MAX_RETRIES) {
    return false;
  }
  if (isHTTPError(error)) {
    return error.response.status >= 500;
  }
  return true;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: shouldRetryQuery,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
