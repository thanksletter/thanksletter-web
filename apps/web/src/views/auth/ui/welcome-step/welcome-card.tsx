import { ChevronSmallIcon } from '@thanksletter/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from '../auth.module.scss';

type WelcomeCardProps = {
  href: string;
  tone: '1' | '5';
  icon: ReactNode;
  title: string;
  desc: string;
};

export function WelcomeCard({ href, tone, icon, title, desc }: WelcomeCardProps) {
  return (
    <Link className={styles.welcomeCard} href={href}>
      <span className={styles.welcomeIcon} data-tone={tone}>
        {icon}
      </span>
      <span className={styles.welcomeCardText}>
        <b className={styles.welcomeCardTitle}>{title}</b>
        <span className={styles.welcomeCardDesc}>{desc}</span>
      </span>
      <ChevronSmallIcon className={styles.welcomeChevron} />
    </Link>
  );
}
