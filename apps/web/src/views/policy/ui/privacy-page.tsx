import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { privacy } from '../model/privacy';
import { PolicyDocument } from './policy-document/policy-document';
import styles from './policy-page.module.scss';

export function PrivacyPage() {
  return (
    <AppShell
      mainClassName={styles.policyMain}
      topbar={<Topbar title="개인정보 처리방침" back={routes.login} />}
    >
      <PolicyDocument document={privacy} />
    </AppShell>
  );
}
