'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useVerify } from '../model/use-verify';
import { CHIPS, REASONS } from '../model/verify-config';
import { AccountHelpDialog } from './account-help-dialog/account-help-dialog';
import styles from './auth.module.scss';
import { CodeStep } from './code-step/code-step';
import { PrivacyConsentSheet } from './consent-sheet/privacy-consent-sheet';
import { DoneStep } from './done-step/done-step';
import { PhoneStep } from './phone-step/phone-step';
import { CodeArt } from './verify-art/code-art';
import { PhoneArt } from './verify-art/phone-art';

export function VerifyScreen() {
  const verify = useVerify();
  return (
    <AppShell topbar={<Topbar title="" onBack={verify.stepBack} />}>
      <div className={styles.auth} data-step={verify.step}>
        <div className={styles.authForm}>
          <PhoneStep
            reason={REASONS[verify.from]}
            phone={verify.phone}
            showSkip={verify.from === 'signup' && verify.step === 'phone'}
            onRequest={verify.request}
            onSkip={verify.skip}
            onHelp={verify.openHelp}
          />
          <CodeStep sentTo={verify.sentTo} code={verify.code} />
          <DoneStep done={verify.done} />
        </div>
        <PhoneArt chip={CHIPS[verify.from]} />
        <CodeArt />
      </div>
      <PrivacyConsentSheet
        open={verify.privacyOpen}
        onClose={verify.closePrivacy}
        onAgree={verify.agreePrivacy}
      />
      <AccountHelpDialog open={verify.helpOpen} onClose={verify.closeHelp} />
    </AppShell>
  );
}
