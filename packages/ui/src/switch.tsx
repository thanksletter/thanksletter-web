import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef } from 'react';

import styles from './ui.module.scss';

type SwitchProps = Omit<ComponentPropsWithRef<'button'>, 'onChange'> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Switch({ checked, onCheckedChange, className, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      {...props}
      aria-checked={checked}
      className={classNames(styles.switch, className)}
      onClick={() => onCheckedChange(!checked)}
    />
  );
}
