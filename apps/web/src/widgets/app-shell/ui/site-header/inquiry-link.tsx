'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/shared/config/routes';

export function InquiryLink() {
  const pathname = usePathname();
  return (
    <Link
      className={cx(ui.siteNavLink, ui.siteHeaderAbout)}
      href={routes.inquiry}
      aria-current={pathname === routes.inquiry ? 'page' : undefined}
    >
      문의하기
    </Link>
  );
}
