'use client';

import { classNames as cx } from '@thanksletter/utils';

import { useLetterboxContext } from '../../model/letterbox-context';
import { useLoadMore } from '../../model/use-load-more';
import styles from '../letterbox.module.scss';
import { DraftGroup } from './draft-group';
import { InboxLabel } from './inbox-label';
import { InboxSearch } from './inbox-search';
import { SearchEmpty } from './search-empty';
import { SentGroup } from './sent-group';

export function SentList() {
  const { lists, navigation, currentCode, sentPages, itemMenu } = useLetterboxContext();
  const { sent } = lists;
  const end = useLoadMore(sentPages, navigation.tab === 'sent');
  return (
    <div className={cx(styles.inboxScroll, styles.inboxSent)}>
      <InboxSearch
        label="보낸 편지 검색"
        value={sent.search}
        hidden={sent.total === 0}
        onChange={sent.setSearch}
      />
      <InboxLabel hidden={sent.drafts.length === 0}>임시 저장</InboxLabel>
      <DraftGroup
        drafts={sent.drafts}
        currentCode={currentCode}
        anchor={itemMenu}
        onOpen={(code) => navigation.open({ kind: 'draft', code })}
      />
      <InboxLabel hidden={sent.sent.length === 0}>보낸 기록</InboxLabel>
      <SentGroup
        letters={sent.sent}
        currentCode={currentCode}
        anchor={itemMenu}
        onOpen={(code) => navigation.open({ kind: 'sent', code })}
      />
      <SearchEmpty visible={sent.noMatch} query={sent.search} />
      <div ref={end} />
      {sentPages.isFetchNextPageError && (
        <button type="button" onClick={() => void sentPages.fetchNextPage()}>
          다시 시도
        </button>
      )}
    </div>
  );
}
