import { ChevronIcon } from '@thanksletter/ui';
import Link from 'next/link';

import styles from './terms-consent.module.scss';

type ConsentItemProps = { href: string; label: string };

export function ConsentItem({ href, label }: ConsentItemProps) {
  return (
    <li>
      <Link className={styles.consentLink} href={href}>
        <span className={styles.consentRequired}>필수</span>
        <span className={styles.consentLabel}>{label}</span>
        <ChevronIcon className={styles.consentChevron} />
      </Link>
    </li>
  );
}
