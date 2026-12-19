'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';
import Link from 'next/link';
import { useState } from 'react';

import { draftRestoreQuery, readDraft } from '@/entities/letter';
import { useDemoSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import { WRITE_TEXT } from '../model/write-text';
import { WriteScreen } from './write-screen';
import { WriteSkeleton } from './write-skeleton/write-skeleton';

type RestoredScreenProps = {
  userSeq: number;
  entryId: string;
  round: number;
  onRestart: () => void;
};

function RestoredScreen({ userSeq, entryId, round, onRestart }: RestoredScreenProps) {
  const { data } = useSuspenseQuery(draftRestoreQuery(String(userSeq), entryId));

  return <WriteScreen key={round} serverDraft={round === 0 ? data : null} onRestart={onRestart} />;
}

function DraftFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <AppShell topbar={<Topbar title="" />}>
      <p role="alert">{WRITE_TEXT.draftFailed}</p>
      <button type="button" onClick={onRetry}>
        {WRITE_TEXT.retry}
      </button>
    </AppShell>
  );
}

function RestoreDraft({ userSeq }: { userSeq: number }) {
  const [local] = useState(readDraft);
  const [entryId] = useState(() => crypto.randomUUID());
  const [round, setRound] = useState(0);
  const restart = () => setRound((value) => value + 1);

  if (local?.handoff) return <WriteScreen key={round} serverDraft={null} onRestart={restart} />;

  return (
    <AsyncBoundary
      pendingFallback={<WriteSkeleton />}
      errorFallback={({ reset }) =>
        local ? <WriteScreen key={round} onRestart={restart} /> : <DraftFailure onRetry={reset} />
      }
    >
      <RestoredScreen userSeq={userSeq} entryId={entryId} round={round} onRestart={restart} />
    </AsyncBoundary>
  );
}

export function WritePage() {
  const ready = useClientReady();
  const session = useDemoSession();

  if (!ready) return <AppShell topbar={<Topbar title="" />}>{null}</AppShell>;
  if (session?.userSeq === undefined) {
    return (
      <AppShell topbar={<Topbar title="" />}>
        <Link href={routes.login}>로그인</Link>
      </AppShell>
    );
  }
  return <RestoreDraft key={session.userSeq} userSeq={session.userSeq} />;
}
