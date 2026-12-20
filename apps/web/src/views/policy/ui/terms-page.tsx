import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { terms } from '../model/terms';
import { PolicyDocument } from './policy-document/policy-document';
import styles from './policy-page.module.scss';

type TermsPageProps = { fromSignUp: boolean };

export function TermsPage({ fromSignUp }: TermsPageProps) {
  return (
    <AppShell
      mainClassName={styles.policyMain}
      topbar={<Topbar title="이용약관" back={fromSignUp ? routes.loginTerms : routes.home} />}
    >
      <PolicyDocument document={terms} />
    </AppShell>
  );
}
