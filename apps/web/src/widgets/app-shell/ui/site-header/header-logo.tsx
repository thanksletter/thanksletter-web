import { ui } from '@thanksletter/ui';
import Image from 'next/image';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

export function HeaderLogo() {
  return (
    <Link className={ui.siteHeaderLogo} href={routes.home}>
      <Image
        className={ui.siteHeaderMark}
        src="/brand/logo-mark.png"
        alt=""
        width={32}
        height={32}
        priority
      />
      <span className={ui.siteHeaderName}>Thanks Letter</span>
    </Link>
  );
}
