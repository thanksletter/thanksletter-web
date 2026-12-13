import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { ErrorFallback, LoadingFallback } from '@thanksletter/ui/async-boundary';
import { useEffect } from 'react';

export function RoutePending() {
  return <LoadingFallback />;
}

export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  useEffect(() => {
    resetQueries();
  }, [resetQueries]);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorFallback onRetry={() => void router.invalidate()} />;
}

export function RouteNotFound() {
  return (
    <ErrorFallback title="페이지를 찾을 수 없어요" description="주소가 맞는지 확인해 주세요." />
  );
}
