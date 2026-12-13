import { ui } from '@thanksletter/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';

type ProfileLinkProps = {
  href: string;
  onSelect: () => void;
  children: ReactNode;
};

export function ProfileLink({ href, onSelect, children }: ProfileLinkProps) {
  return (
    <Link className={ui.siteProfileItem} role="menuitem" href={href} onClick={onSelect}>
      {children}
    </Link>
  );
}
