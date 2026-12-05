'use client';

import { classNames as cx } from '@thanksletter/utils';

import type { FriendsState } from '@/entities/friend';

import { useFriendSearch } from '../../model/use-friend-search';
import styles from '../friends-page.module.scss';
import { RequestPreview } from '../requests/request-preview';
import { AddFriendRow } from './add-friend-row';
import { FriendCountLabel } from './friend-count-label';
import { FriendList } from './friend-list';
import { FriendSearch } from './friend-search';
import { FriendsEmpty } from './friends-empty';
import { SearchEmpty } from './search-empty';

type FriendsPanelProps = { data: FriendsState; onAdd: () => void; onShowAll: () => void };

export function FriendsPanel({ data, onAdd, onShowAll }: FriendsPanelProps) {
  const search = useFriendSearch(data);
  return (
    <section className={cx(styles.peoplePanel, styles.peopleFriends)} aria-label="친구">
      {!search.none && <FriendSearch value={search.query} onChange={search.setQuery} />}
      {!search.none && <AddFriendRow onAdd={onAdd} />}
      {data.requests.length > 0 && (
        <RequestPreview requests={data.requests} onShowAll={onShowAll} />
      )}
      {!search.none && <FriendCountLabel total={search.total} />}
      <FriendList friends={search.matches} />
      {!search.none && search.matches.length === 0 && <SearchEmpty />}
      {search.none && <FriendsEmpty onAdd={onAdd} />}
    </section>
  );
}
