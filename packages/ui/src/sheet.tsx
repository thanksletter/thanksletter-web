import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithoutRef } from 'react';

import styles from './ui.module.scss';

type SheetProps = ComponentPropsWithoutRef<'section'> & {
  wide?: boolean;
  center?: boolean;
  panel?: boolean;
};

export function Sheet({ wide, center, panel, className, ...props }: SheetProps) {
  return (
    <section
      {...props}
      className={classNames(
        styles.sheet,
        wide && styles.wide,
        center && styles.center,
        panel && styles.panel,
        className,
      )}
    />
  );
}
