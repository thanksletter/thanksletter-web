'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useLetterbox } from '../model/use-letterbox';
import styles from './letterbox.module.scss';
import { LetterboxContent } from './letterbox-content';

export function SignedInLetterbox() {
  const state = useLetterbox();
  return (
    <AppShell
      mainClassName={styles.letterboxMain}
      topbar={<Topbar title="편지함" onBack={state.navigation.back} />}
    >
      <LetterboxContent state={state} />
    </AppShell>
  );
}
