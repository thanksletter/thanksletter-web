import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../about-page.module.scss';

type AboutTextProps = {
  follow?: boolean;
  children: ReactNode;
};

export function AboutText({ follow, children }: AboutTextProps) {
  return <p className={cx(styles.aboutText, follow && styles.aboutTextFollow)}>{children}</p>;
}
