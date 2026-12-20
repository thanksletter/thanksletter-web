'use client';

import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import styles from './letterbox.module.scss';
import { SignedInLetterbox } from './signed-in-letterbox';

type LetterboxScreenProps = { signedIn: boolean };

export function LetterboxScreen({ signedIn }: LetterboxScreenProps) {
  if (signedIn)
    return (
      <AsyncBoundary>
        <SignedInLetterbox />
      </AsyncBoundary>
    );
  return (
    <AppShell
      mainClassName={styles.letterboxMain}
      topbar={<Topbar title="편지함" back={routes.home} />}
    >
      {null}
    </AppShell>
  );
}
