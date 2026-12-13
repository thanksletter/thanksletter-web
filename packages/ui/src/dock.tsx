import { classNames } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './ui.module.scss';

type DockProps = {
  className?: string;
  children: ReactNode;
};

export function Dock({ className, children }: DockProps) {
  return <div className={classNames(styles.dock, className)}>{children}</div>;
}
