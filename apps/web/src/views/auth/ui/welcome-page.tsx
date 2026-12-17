'use client';

import { useDemoSession } from '@/entities/user';
import { AppShell } from '@/widgets/app-shell';

import styles from './auth.module.scss';
import { WelcomeStep } from './welcome-step/welcome-step';

export function WelcomePage() {
  const session = useDemoSession();
  return (
    <AppShell>
      <div className={styles.auth}>
        <div className={styles.authForm}>
          <WelcomeStep name={session?.name ?? ''} />
        </div>
      </div>
    </AppShell>
  );
}
