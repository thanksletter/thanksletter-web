import { classNames } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './ui.module.scss';

type StateViewProps = {
  className?: string;
  compact?: boolean;
  hidden?: boolean;
  mark?: ReactNode;
  title?: ReactNode;
  body?: ReactNode;
  actions?: ReactNode;
};

export function StateView({
  className,
  compact,
  hidden,
  mark,
  title,
  body,
  actions,
}: StateViewProps) {
  return (
    <div
      className={classNames(styles.state, compact && styles.stateCompact, className)}
      hidden={hidden}
    >
      {mark && <span className={styles.stateMark}>{mark}</span>}
      {title && <p className={styles.stateTitle}>{title}</p>}
      {body && <p className={styles.stateBody}>{body}</p>}
      {actions && <div className={styles.stateActions}>{actions}</div>}
    </div>
  );
}
