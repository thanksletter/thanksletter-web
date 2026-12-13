'use client';

import { RollingContext } from '../model/rolling-context';
import { useRolling } from '../model/use-rolling';
import { RollingShell } from './shell/rolling-shell';

export function RollingPage() {
  const rolling = useRolling();
  return (
    <RollingContext value={rolling}>
      <RollingShell />
    </RollingContext>
  );
}
