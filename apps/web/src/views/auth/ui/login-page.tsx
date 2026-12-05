'use client';

import { KakaoSheet } from '@/features/login';
import { AppShell } from '@/widgets/app-shell';

import { useLogin } from '../model/use-login';
import { TermsConsentSheet } from './consent-sheet/terms-consent-sheet';
import { LoginHero } from './login-hero/login-hero';

export function LoginPage() {
  const login = useLogin();
  return (
    <AppShell hideLogin>
      <LoginHero onStart={login.start} />
      <TermsConsentSheet
        open={login.termsOpen}
        onClose={login.closeTerms}
        onAgree={login.agreeTerms}
      />
      <KakaoSheet login={login} />
    </AppShell>
  );
}
