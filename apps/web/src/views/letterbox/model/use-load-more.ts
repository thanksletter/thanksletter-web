'use client';

import { useEffect, useRef } from 'react';

type Pages = {
  fetchNextPage: (options?: { cancelRefetch?: boolean }) => Promise<unknown>;
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
};

export function useLoadMore(pages: Pages, active: boolean) {
  const end = useRef<HTMLDivElement>(null);
  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } = pages;
  useEffect(() => {
    if (!end.current || !hasNextPage || isFetching || isFetchNextPageError || !active) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, active, fetchNextPage]);
  return end;
}
