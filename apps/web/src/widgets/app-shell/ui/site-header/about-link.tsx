'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/shared/config/routes';

export function AboutLink() {
  const pathname = usePathname();
  return (
    <Link
      className={cx(ui.siteNavLink, ui.siteHeaderAbout)}
      href={routes.about}
      aria-current={pathname === routes.about ? 'page' : undefined}
    >
      서비스 소개
    </Link>
  );
}
