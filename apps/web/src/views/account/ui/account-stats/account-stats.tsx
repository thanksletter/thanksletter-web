import { useQuery } from '@tanstack/react-query';

import { paperCountQuery } from '@/entities/rolling-paper';

import { readStats } from '../../model/account-stats';
import styles from '../account.module.scss';
import { AccountStat } from './account-stat';

export function AccountStats() {
  const { data: paperCount = 0 } = useQuery(paperCountQuery());
  const stats = readStats(paperCount);
  return (
    <nav className={styles.accountStats} aria-label="내 활동">
      {stats.map((stat) => (
        <AccountStat key={stat.label} stat={stat} />
      ))}
    </nav>
  );
}
