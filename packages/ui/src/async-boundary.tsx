'use client';

import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { type ReactNode, Suspense } from 'react';
import { ErrorBoundary, type OnErrorCallback } from 'react-error-boundary';

import styles from './async-boundary.module.scss';
import { Button } from './button';

export type ErrorFallbackProps = {
  title?: ReactNode;
  description?: ReactNode;
  onRetry?: () => void;
};

export function ErrorFallback({
  title = '문제가 생겼어요',
  description = '잠시 후 다시 시도해 주세요.',
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div role="alert" className={styles.error}>
      <p className={styles.title}>{title}</p>
      <p className={styles.description}>{description}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}

export function LoadingFallback({ label = '불러오는 중' }: { label?: string }) {
  return (
    <div role="status" className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}

export type AsyncBoundaryErrorProps = {
  error: unknown;
  reset: () => void;
};

export type AsyncBoundaryProps = {
  children: ReactNode;
  pendingFallback?: ReactNode;
  errorFallback?: (props: AsyncBoundaryErrorProps) => ReactNode;
  shouldCatch?: (error: unknown) => boolean;
  resetKeys?: unknown[];
  onError?: OnErrorCallback;
};

export function AsyncBoundary({
  children,
  pendingFallback = <LoadingFallback />,
  errorFallback,
  shouldCatch,
  resetKeys,
  onError,
}: AsyncBoundaryProps) {
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  return (
    <ErrorBoundary
      onReset={resetQueries}
      resetKeys={resetKeys}
      onError={onError}
      fallbackRender={({ error, resetErrorBoundary }) => {
        if (shouldCatch && !shouldCatch(error)) {
          throw error;
        }
        const reset = () => resetErrorBoundary();
        return errorFallback ? errorFallback({ error, reset }) : <ErrorFallback onRetry={reset} />;
      }}
    >
      <Suspense fallback={pendingFallback}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export { useErrorBoundary } from 'react-error-boundary';
