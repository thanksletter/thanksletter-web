import { readErrorStatus } from '@thanksletter/api';

const TEMPORARY_STATUSES = [408, 429];

export function isTemporary(error: unknown) {
  const status = readErrorStatus(error);
  return status === null || status >= 500 || TEMPORARY_STATUSES.includes(status);
}
