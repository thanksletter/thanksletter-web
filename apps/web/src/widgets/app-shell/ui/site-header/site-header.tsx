'use client';

import { ui } from '@thanksletter/ui';

import { useDemoSession } from '@/entities/user';

import { useSuspensionGuard } from '../../model/use-suspension-guard';
import { AboutLink } from './about-link';
import { HeaderLogo } from './header-logo';
import { InquiryLink } from './inquiry-link';
import { LoginLink } from './login-link';
import { NotificationMenu } from './notification-menu';
import { ProfileMenu } from './profile-menu/profile-menu';

type SiteHeaderProps = {
  hideLogin?: boolean;
};

export function SiteHeader({ hideLogin }: SiteHeaderProps) {
  const session = useDemoSession();
  useSuspensionGuard(session?.suspended ?? false);

  return (
    <header className={ui.siteHeader}>
      <div className={ui.siteHeaderInner}>
        <div className={ui.siteHeaderStart}>
          <HeaderLogo />
          <AboutLink />
          {session?.signedIn && <InquiryLink />}
        </div>
        <nav className={ui.siteNav} aria-label="주요 메뉴">
          {session && !session.signedIn && !hideLogin && <LoginLink />}
          {session?.signedIn && !session.suspended && <NotificationMenu />}
          {session?.signedIn && <ProfileMenu name={session.name} suspended={session.suspended} />}
        </nav>
      </div>
    </header>
  );
}
