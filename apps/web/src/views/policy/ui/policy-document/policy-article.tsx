import type { ReactNode } from 'react';

import styles from '../policy-page.module.scss';

type PolicyArticleProps = {
  title: string;
  children: ReactNode;
};

export function PolicyArticle({ title, children }: PolicyArticleProps) {
  return (
    <section className={styles.policyArticle}>
      <h3 className={styles.policyArticleTitle}>{title}</h3>
      {children}
    </section>
  );
}
