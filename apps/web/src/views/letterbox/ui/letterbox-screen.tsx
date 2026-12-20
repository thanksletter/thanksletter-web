'use client';

import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import styles from './letterbox.module.scss';
import { LetterboxBoundary } from './letterbox-boundary';

type LetterboxScreenProps = { signedIn: boolean };

export function LetterboxScreen({ signedIn }: LetterboxScreenProps) {
  if (signedIn) return <LetterboxBoundary />;
  return (
    <AppShell
      mainClassName={styles.letterboxMain}
      topbar={<Topbar title="편지함" back={routes.home} />}
    >
      {null}
    </AppShell>
  );
}
