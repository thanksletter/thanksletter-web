'use client';

import { classNames as cx } from '@thanksletter/utils';
import { useEffect, useRef } from 'react';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { InboxLabel } from './inbox-label';
import { InboxSearch } from './inbox-search';
import { ReceivedEmpty } from './received-empty';
import { ReceivedGroup } from './received-group';
import { RequestBanner } from './request-banner';
import { SearchEmpty } from './search-empty';

export function ReceivedList() {
  const { lists, navigation, currentCode, pages } = useLetterboxContext();
  const { received } = lists;
  const end = useRef<HTMLDivElement>(null);
  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } = pages;
  useEffect(() => {
    if (
      !end.current ||
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError ||
      navigation.tab !== 'received'
    )
      return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, navigation.tab, fetchNextPage]);
  const open = (code: string) => navigation.open({ kind: 'received', code });
  return (
    <div className={cx(styles.inboxScroll, styles.inboxReceived)}>
      <InboxSearch
        label="받은 편지 검색"
        value={received.search}
        hidden={received.total === 0}
        onChange={received.setSearch}
      />
      <RequestBanner requests={received.requests} />
      <InboxLabel received hidden={received.fresh.length === 0}>
        새로 온 편지
      </InboxLabel>
      <ReceivedGroup letters={received.fresh} currentCode={currentCode} onOpen={open} />
      <InboxLabel received hidden={received.past.length === 0}>
        지난 편지
      </InboxLabel>
      <ReceivedGroup letters={received.past} currentCode={currentCode} onOpen={open} />
      <SearchEmpty visible={received.noMatch} query={received.search} />
      <div ref={end} />
      {isFetchNextPageError && (
        <button type="button" onClick={() => void fetchNextPage()}>
          다시 시도
        </button>
      )}
      <ReceivedEmpty hidden={received.total > 0} />
    </div>
  );
}
