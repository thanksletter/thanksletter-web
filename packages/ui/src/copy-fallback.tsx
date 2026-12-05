import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef } from 'react';

import styles from './ui.module.scss';

type CopyFallbackProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'readOnly'>;

export function CopyFallback({ className, ...props }: CopyFallbackProps) {
  return (
    <input {...props} className={classNames(styles.copyFallback, className)} type="text" readOnly />
  );
}
