import { createContext, useContext } from 'react';

import type { Rolling } from './use-rolling';

export const RollingContext = createContext<Rolling | null>(null);

export function useRollingContext() {
  const rolling = useContext(RollingContext);
  if (!rolling) throw new Error('RollingContext 안에서 사용합니다.');
  return rolling;
}
