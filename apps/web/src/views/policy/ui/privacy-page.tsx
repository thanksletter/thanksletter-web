import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { privacy } from '../model/privacy';
import { PolicyDocument } from './policy-document/policy-document';
import styles from './policy-page.module.scss';

type PrivacyPageProps = { fromSignUp: boolean };

export function PrivacyPage({ fromSignUp }: PrivacyPageProps) {
  return (
    <AppShell
      mainClassName={styles.policyMain}
      topbar={
        <Topbar title="개인정보 처리방침" back={fromSignUp ? routes.loginTerms : routes.home} />
      }
    >
      <PolicyDocument document={privacy} />
    </AppShell>
  );
}
