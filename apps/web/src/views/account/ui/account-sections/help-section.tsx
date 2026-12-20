import { routes } from '@/shared/config/routes';

import { AccountLinkRow } from './account-link-row';
import { AccountSection } from './account-section';

const HELP_LINKS = [
  { label: '서비스 소개', href: routes.about },
  { label: '문의하기', href: routes.inquiry },
  { label: '이용약관', href: routes.terms },
  { label: '개인정보 처리방침', href: routes.privacy },
];

export function HelpSection() {
  return (
    <AccountSection id="help" title="고객 지원">
      {HELP_LINKS.map((link) => (
        <AccountLinkRow key={link.href} href={link.href} label={link.label} />
      ))}
    </AccountSection>
  );
}
