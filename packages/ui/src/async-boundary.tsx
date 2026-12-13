'use client';

import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { type ReactNode, Suspense } from 'react';
import { ErrorBoundary, type OnErrorCallback } from 'react-error-boundary';

import { ErrorFallback } from './error-fallback';
import { LoadingFallback } from './loading-fallback';

export { ErrorFallback, type ErrorFallbackProps } from './error-fallback';
export { LoadingFallback } from './loading-fallback';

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
