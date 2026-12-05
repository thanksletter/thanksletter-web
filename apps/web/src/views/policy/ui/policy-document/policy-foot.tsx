import { ui } from '@thanksletter/ui';
import Link from 'next/link';

import type { PolicyLink } from '../../model/policy-document';
import styles from '../policy-page.module.scss';

type PolicyFootProps = {
  link: PolicyLink;
};

export function PolicyFoot({ link }: PolicyFootProps) {
  return (
    <footer className={styles.policyFoot}>
      <span>Thanks Letter</span>
      <Link className={ui.link} href={link.href}>
        {link.label}
      </Link>
    </footer>
  );
}
