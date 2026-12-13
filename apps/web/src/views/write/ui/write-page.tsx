'use client';

import { useState } from 'react';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import { WriteScreen } from './write-screen';

export function WritePage() {
  const ready = useClientReady();
  const [round, setRound] = useState(0);

  if (!ready) return <AppShell topbar={<Topbar title="" />}>{null}</AppShell>;
  return <WriteScreen key={round} onRestart={() => setRound((value) => value + 1)} />;
}
