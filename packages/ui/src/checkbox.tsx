import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef } from 'react';

import styles from './controls.module.scss';

export function Checkbox({ className, ...props }: Omit<ComponentPropsWithRef<'input'>, 'type'>) {
  return <input {...props} type="checkbox" className={classNames(styles.checkbox, className)} />;
}
