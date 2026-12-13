import { classNames } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './ui.module.scss';

type DockRowProps = {
  className?: string;
  children: ReactNode;
};

export function DockRow({ className, children }: DockRowProps) {
  return <div className={classNames(styles.dockRow, className)}>{children}</div>;
}
