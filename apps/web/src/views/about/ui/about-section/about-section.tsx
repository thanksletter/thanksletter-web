import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../about-page.module.scss';

type AboutSectionProps = {
  id: string;
  title: string;
  sub?: boolean;
  children: ReactNode;
};

export function AboutSection({ id, title, sub, children }: AboutSectionProps) {
  const Heading = sub ? 'h3' : 'h2';
  return (
    <section className={cx(styles.aboutSection, sub && styles.aboutSubsection)} id={id}>
      <Heading className={styles.aboutHeading}>{title}</Heading>
      {children}
    </section>
  );
}
