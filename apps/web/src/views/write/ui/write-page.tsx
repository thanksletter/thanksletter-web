'use client';

import { usePrefetchQuery, useSuspenseQuery } from '@tanstack/react-query';
import { StateView, ui } from '@thanksletter/ui';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { noteRecipientsQuery } from '@/entities/friend';
import { draftDetailQuery } from '@/entities/letter';
import { useDemoSession } from '@/entities/user';
import { DRAFT_PARAM, routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import { WRITE_TEXT } from '../model/write-text';
import { LoadFailure } from './load-failure';
import { NewWriteScreen } from './new-write-screen';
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
      <LoadFailure message={WRITE_TEXT.draftFailed} onRetry={onRetry} />
    </AppShell>
  );
}

function WriteSession({ userSeq }: { userSeq: number }) {
  usePrefetchQuery(noteRecipientsQuery(userSeq));
  const router = useRouter();
  const params = useSearchParams();
  const [draftId] = useState(() => params.get(DRAFT_PARAM));
  const [round, setRound] = useState(0);
  const restart = () => {
    setRound((value) => value + 1);
    router.replace(routes.write);
  };

  if (round > 0) return <WriteScreen key={round} onRestart={restart} />;
  if (!draftId) return <NewWriteScreen onRestart={restart} />;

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
        <StateView
          title={WRITE_TEXT.loginTitle}
          body={WRITE_TEXT.loginBody}
          actions={
            <Link className={cx(ui.btn, ui.medium, ui.primary)} href={routes.login}>
              {WRITE_TEXT.login}
            </Link>
          }
        />
      </AppShell>
    );
  }
  return <WriteSession key={session.userSeq} userSeq={session.userSeq} />;
}
