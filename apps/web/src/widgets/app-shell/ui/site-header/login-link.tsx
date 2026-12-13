'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { forgetReturn } from '@/features/login';

import { loginHref } from '../../lib/login-href';

export function LoginLink() {
  const pathname = usePathname();
  const [href, setHref] = useState<string | null>(null);
  const pointHere = () => setHref(loginHref(location.pathname, location.search));

  return (
    <Link
      className={cx(ui.siteNavLink, ui.siteNavLogin)}
      href={href ?? loginHref(pathname)}
      onPointerDown={pointHere}
      onKeyDown={pointHere}
      onFocus={pointHere}
      onContextMenu={pointHere}
      onClick={() => forgetReturn()}
    >
      로그인
    </Link>
  );
}
