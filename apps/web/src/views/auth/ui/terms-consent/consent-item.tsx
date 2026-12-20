import Link from 'next/link';

import styles from './terms-consent.module.scss';

type ConsentItemProps = { href: string; label: string };

export function ConsentItem({ href, label }: ConsentItemProps) {
  return (
    <li>
      <Link className={styles.consentLink} href={href}>
        <span className={styles.consentRequired}>필수</span>
        {label}
      </Link>
    </li>
  );
}
