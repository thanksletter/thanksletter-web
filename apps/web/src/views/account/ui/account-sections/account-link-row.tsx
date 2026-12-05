import { ChevronIcon } from '@thanksletter/ui';
import Link from 'next/link';

import styles from '../account.module.scss';

type AccountLinkRowProps = { href: string; label: string; side?: string };

export function AccountLinkRow({ href, label, side }: AccountLinkRowProps) {
  return (
    <Link className={styles.accountRow} href={href}>
      <span className={styles.accountRowLabel}>{label}</span>
      <span className={styles.accountRowSide}>
        {side !== undefined && <span>{side}</span>}
        <ChevronIcon className={styles.accountChevron} />
      </span>
    </Link>
  );
}
