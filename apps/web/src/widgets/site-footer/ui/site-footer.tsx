import { classNames as cx } from '@thanksletter/utils';

import { routes } from '@/shared/config/routes';

import { FooterLink } from './footer-link';
import styles from './site-footer.module.scss';

type SiteFooterProps = {
  className?: string;
};

export function SiteFooter({ className }: SiteFooterProps) {
  return (
    <footer className={cx(styles.footer, className)}>
      <nav className={styles.footerLinks} aria-label="서비스 정보">
        <FooterLink href={routes.about}>서비스 소개</FooterLink>
        <FooterLink href={routes.terms}>이용약관</FooterLink>
        <FooterLink href={routes.privacy} strong>
          개인정보 처리방침
        </FooterLink>
      </nav>
      <p className={styles.footerCopy}>© 2026 Thanks Letter</p>
    </footer>
  );
}
