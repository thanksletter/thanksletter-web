import { queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { UserStats } from '../model/user-stats';

export async function fetchMyStats() {
  return readData(await http.get('/api/users/me/stats').json<Payload<UserStats>>());
}

export const myStatsQuery = () =>
  queryOptions({ queryKey: ['users', 'me', 'stats'] as const, queryFn: fetchMyStats });
