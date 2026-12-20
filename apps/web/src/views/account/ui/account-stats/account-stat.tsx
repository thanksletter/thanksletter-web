import Link from 'next/link';

import type { AccountStat as AccountStatData } from '../../model/account-stats';
import styles from '../account.module.scss';

type AccountStatProps = { stat: AccountStatData };

export function AccountStat({ stat }: AccountStatProps) {
  return (
    <Link className={styles.accountStat} href={stat.href}>
      <b className={styles.accountStatCount} data-empty={stat.count === 0 ? '' : undefined}>
        {stat.count ?? '-'}
      </b>
      <span className={styles.accountStatLabel}>{stat.label}</span>
    </Link>
  );
}
