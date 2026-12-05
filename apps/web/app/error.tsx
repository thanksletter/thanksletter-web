'use client';

import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorFallback } from '@thanksletter/ui/async-boundary';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect } from 'react';

import styles from './fallback.module.scss';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={styles.main}>
      <ErrorFallback
        onRetry={() => {
          resetQueries();
          startTransition(() => {
            router.refresh();
            reset();
          });
        }}
      />
    </main>
  );
}
