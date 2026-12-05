import type { ReactNode } from 'react';

import styles from './home-page.module.scss';

type SectionHeadProps = {
  label: string;
  title: string;
  lead: ReactNode;
};

export function SectionHead({ label, title, lead }: SectionHeadProps) {
  return (
    <header className={styles.head}>
      <p className={styles.label}>{label}</p>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.lead}>{lead}</p>
    </header>
  );
}
