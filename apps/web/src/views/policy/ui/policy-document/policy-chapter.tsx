import type { ReactNode } from 'react';

import styles from '../policy-page.module.scss';

type PolicyChapterProps = {
  title: string;
  children: ReactNode;
};

export function PolicyChapter({ title, children }: PolicyChapterProps) {
  return (
    <section className={styles.policyChapter}>
      <h2 className={styles.policyChapterTitle}>{title}</h2>
      {children}
    </section>
  );
}
