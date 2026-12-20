import type { ReactNode } from 'react';

import styles from './async-boundary.module.scss';
import { Button } from './button';

export type ErrorFallbackProps = {
  title?: ReactNode;
  description?: ReactNode;
  onRetry?: () => void;
  action?: ReactNode;
};

export function ErrorFallback({
  title = '문제가 생겼어요',
  description = '잠시 후 다시 시도해 주세요.',
  onRetry,
  action,
}: ErrorFallbackProps) {
  return (
    <div role="alert" className={styles.error}>
      <p className={styles.title}>{title}</p>
      <p className={styles.description}>{description}</p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          다시 시도
        </Button>
      )}
      {action}
    </div>
  );
}
