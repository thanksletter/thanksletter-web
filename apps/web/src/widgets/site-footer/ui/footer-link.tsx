import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './site-footer.module.scss';

type FooterLinkProps = {
  href: string;
  children: ReactNode;
};

export function FooterLink({ href, children }: FooterLinkProps) {
  return (
    <Link className={styles.footerLink} href={href}>
      {children}
    </Link>
  );
}
