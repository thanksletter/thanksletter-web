'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useTermsConsent } from '../model/use-terms-consent';
import styles from './login.module.scss';
import { TermsConsent } from './terms-consent/terms-consent';
import { TermsIntro } from './terms-consent/terms-intro';

export function TermsPage() {
  const consent = useTermsConsent();
  return (
    <AppShell hideLogin topbar={<Topbar title="" hideBack />}>
      <div className={styles.login}>
        <TermsIntro />
        <TermsConsent onAgree={consent.agree} onClose={consent.decline} />
      </div>
    </AppShell>
  );
}
