import type { QueryClient } from '@tanstack/react-query';
import { isUnauthorized } from '@thanksletter/api';

import { refreshPaper } from '@/entities/rolling-paper';

import { isTemporary } from './paper-error';

export type PaperAccessCheck = 'open' | 'lost' | 'unknown' | 'signed-out';

export async function checkAccess(
  queryClient: QueryClient,
  paperKey: string,
): Promise<PaperAccessCheck> {
  try {
    return (await refreshPaper(queryClient, paperKey)) ? 'open' : 'lost';
  } catch (error) {
    if (isUnauthorized(error)) return 'signed-out';
    return isTemporary(error) ? 'unknown' : 'lost';
  }
}
