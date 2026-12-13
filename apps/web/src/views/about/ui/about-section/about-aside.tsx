import type { ReactNode } from 'react';

import styles from '../about-page.module.scss';

type AboutAsideProps = {
  children: ReactNode;
};

export function AboutAside({ children }: AboutAsideProps) {
  return <p className={styles.aboutAside}>{children}</p>;
}
