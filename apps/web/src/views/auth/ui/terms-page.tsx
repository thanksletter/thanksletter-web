'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useTermsConsent } from '../model/use-terms-consent';
import styles from './login.module.scss';
import { LoginCardStack } from './login-hero/login-card-stack';
import { LoginIntro } from './login-hero/login-intro';
import { TermsConsent } from './terms-consent/terms-consent';

export function TermsPage() {
  const consent = useTermsConsent();
  return (
    <AppShell hideLogin topbar={<Topbar title="" hideBack />}>
      <div className={styles.login}>
        <LoginCardStack />
        <LoginIntro />
        <TermsConsent onAgree={consent.agree} onClose={consent.decline} />
      </div>
    </AppShell>
  );
}
