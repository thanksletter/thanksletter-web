import { classNames } from '@thanksletter/utils';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import styles from './ui.module.scss';

type LineFieldProps = Omit<ComponentPropsWithRef<'input'>, 'className' | 'id'> & {
  id: string;
  label: ReactNode;
  className?: string;
  boxClassName?: string;
  state?: string;
  fieldHidden?: boolean;
  message?: ReactNode;
  onValueChange?: (value: string) => void;
};

export function LineField({
  id,
  label,
  className,
  boxClassName,
  state,
  fieldHidden,
  message,
  onValueChange,
  onChange,
  ...props
}: LineFieldProps) {
  return (
    <div
      className={classNames(styles.lineField, className)}
      hidden={fieldHidden}
      data-state={state}
    >
      <label className={styles.lineFieldLabel} htmlFor={id}>
        {label}
      </label>
      <div className={classNames(styles.lineFieldInput, boxClassName)}>
        <input
          {...props}
          className={styles.lineFieldControl}
          id={id}
          onChange={onValueChange ? (event) => onValueChange(event.target.value) : onChange}
        />
      </div>
      {message}
    </div>
  );
}
