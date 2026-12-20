'use client';

import { useRouter } from 'next/navigation';

import { DraftChoiceDialog, useDraftChoice } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { WriteScreen } from './write-screen';

export function NewWriteScreen({ onRestart }: { onRestart: () => void }) {
  const router = useRouter();
  const choice = useDraftChoice();

  if (!choice.open) return <WriteScreen onRestart={onRestart} />;

  return (
    <AppShell topbar={<Topbar title="" />}>
      <DraftChoiceDialog choice={choice} onClose={() => router.replace(routes.home)} />
    </AppShell>
  );
}
