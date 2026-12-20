import { readErrorMessage } from '@thanksletter/api';

export function errorTextOf(error: unknown) {
  if (error instanceof Error && !('response' in error)) return error.message;
  return readErrorMessage(error);
}
