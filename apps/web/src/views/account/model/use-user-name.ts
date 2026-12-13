import { readUser } from '@/entities/user';

import { useClientReady } from './use-client-ready';

const DEFAULT_NAME = '채원';

export function useUserName() {
  const ready = useClientReady();
  return ready ? readUser().name : DEFAULT_NAME;
}
