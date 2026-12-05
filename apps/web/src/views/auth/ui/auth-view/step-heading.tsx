import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from '../auth.module.scss';

type StepHeadingProps = { title: ReactNode; sub: ReactNode };

export function StepHeading({ title, sub }: StepHeadingProps) {
  return (
    <>
      <h1 className={cx(ui.title, styles.title)}>{title}</h1>
      <p className={cx(ui.sub, styles.sub)}>{sub}</p>
    </>
  );
}
