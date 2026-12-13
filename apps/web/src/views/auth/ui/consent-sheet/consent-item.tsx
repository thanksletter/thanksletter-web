import Link from 'next/link';

import styles from './consent-sheet.module.scss';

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
