import type { ReactNode } from 'react';

import styles from '../account.module.scss';

type AccountSectionProps = { id: string; title: string; children: ReactNode };

export function AccountSection({ id, title, children }: AccountSectionProps) {
  const titleId = `account-section-${id}`;
  return (
    <section className={styles.accountSection} aria-labelledby={titleId}>
      <h2 className={styles.accountSectionTitle} id={titleId}>
        {title}
      </h2>
      {children}
    </section>
  );
}
