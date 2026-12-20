'use client';

import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { DRAFTS_TEXT } from '../model/drafts-text';
import { useSignInGuard } from '../model/use-sign-in-guard';
import styles from './drafts.module.scss';
import { DraftsContent } from './drafts-content';
import { DraftsSkeleton } from './drafts-skeleton';

export function DraftsPage() {
  const signedIn = useSignInGuard();
  return (
    <AppShell
      mainClassName={styles.draftsMain}
      topbar={<Topbar title={DRAFTS_TEXT.title} back={routes.home} />}
    >
      {signedIn && (
        <AsyncBoundary pendingFallback={<DraftsSkeleton />}>
          <DraftsContent />
        </AsyncBoundary>
      )}
    </AppShell>
  );
}
