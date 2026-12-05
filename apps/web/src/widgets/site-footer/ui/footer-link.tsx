import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './site-footer.module.scss';

type FooterLinkProps = {
  href: string;
  strong?: boolean;
  children: ReactNode;
};

export function FooterLink({ href, strong, children }: FooterLinkProps) {
  return (
    <Link className={cx(styles.footerLink, strong && styles.footerStrong)} href={href}>
      {children}
    </Link>
  );
}
