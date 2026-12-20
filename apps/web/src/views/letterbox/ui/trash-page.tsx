'use client';

import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { useSignInGuard } from '@/features/login';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import styles from './trash/trash.module.scss';
import { TrashContent } from './trash/trash-content';

export function TrashPage() {
  const signedIn = useSignInGuard();
  return (
    <AppShell
      mainClassName={styles.trashMain}
      topbar={<Topbar title="휴지통" back={routes.letterbox} />}
    >
      {signedIn && (
        <AsyncBoundary>
          <TrashContent />
        </AsyncBoundary>
      )}
    </AppShell>
  );
}
