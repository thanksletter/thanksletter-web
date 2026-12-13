import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { terms } from '../model/terms';
import { PolicyDocument } from './policy-document/policy-document';
import styles from './policy-page.module.scss';

export function TermsPage() {
  return (
    <AppShell
      mainClassName={styles.policyMain}
      topbar={<Topbar title="이용약관" back={routes.login} />}
    >
      <PolicyDocument document={terms} />
    </AppShell>
  );
}
