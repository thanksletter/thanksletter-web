'use client';

import { usePrefetchQuery, useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { noteRecipientsQuery } from '@/entities/friend';
import { draftDetailQuery } from '@/entities/letter';
import { useDemoSession } from '@/entities/user';
import { DRAFT_PARAM, routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import { WRITE_TEXT } from '../model/write-text';
import { WriteScreen } from './write-screen';
import { WriteSkeleton } from './write-skeleton/write-skeleton';

type ContinuedScreenProps = { userSeq: number; draftId: string; onRestart: () => void };

function ContinuedScreen({ userSeq, draftId, onRestart }: ContinuedScreenProps) {
  const { data } = useSuspenseQuery(draftDetailQuery(String(userSeq), draftId));

  return <WriteScreen serverDraft={data} onRestart={onRestart} />;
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

function WriteSession({ userSeq }: { userSeq: number }) {
  usePrefetchQuery(noteRecipientsQuery(userSeq));
  const router = useRouter();
  const [draftId] = useState(() => new URLSearchParams(location.search).get(DRAFT_PARAM));
  const [round, setRound] = useState(0);
  const restart = () => {
    setRound((value) => value + 1);
    router.replace(routes.write);
  };

  if (!draftId || round > 0) return <WriteScreen key={round} onRestart={restart} />;

  return (
    <AsyncBoundary
      pendingFallback={<WriteSkeleton />}
      errorFallback={({ reset }) => <DraftFailure onRetry={reset} />}
    >
      <ContinuedScreen userSeq={userSeq} draftId={draftId} onRestart={restart} />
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
  return <WriteSession key={session.userSeq} userSeq={session.userSeq} />;
}
