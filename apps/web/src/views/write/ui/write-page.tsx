'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import { type Draft, draftQuery, readDraft } from '@/entities/letter';
import { useDemoSession } from '@/entities/user';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useClientReady } from '../model/use-client-ready';
import { WriteScreen } from './write-screen';

function RestoreDraft({ userSeq }: { userSeq: number }) {
  const [local] = useState(readDraft);
  const [round, setRound] = useState(0);
  const [restored, setRestored] = useState<{ draft: Draft | null } | undefined>(
    local?.handoff ? { draft: null } : undefined,
  );
  const draft = useQuery({
    ...draftQuery(String(userSeq)),
    enabled: restored === undefined,
    retry: false,
  });

  if (restored === undefined) {
    if (draft.isFetchedAfterMount && draft.isSuccess) {
      setRestored({ draft: draft.data });
    } else if (local && (draft.isError || draft.isPaused)) {
      setRestored({ draft: null });
    }

    return (
      <AppShell topbar={<Topbar title="" />}>
        {draft.isError || draft.isPaused ? (
          <>
            <p role="alert">임시 저장을 불러오지 못했어요</p>
            <button type="button" onClick={() => void draft.refetch()}>
              다시 시도
            </button>
          </>
        ) : (
          <p role="status">임시 저장을 불러오는 중이에요</p>
        )}
      </AppShell>
    );
  }

  return (
    <WriteScreen
      key={round}
      serverDraft={round === 0 ? restored.draft : null}
      onRestart={() => setRound((value) => value + 1)}
    />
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
