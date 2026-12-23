'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { noteRecipientsQuery } from '@/entities/friend';
import { readUserSeq } from '@/entities/user';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';
import { LoadFailure } from '../load-failure';
import styles from '../write-page.module.scss';
import { ContactEmpty } from './contact-empty';
import { ContactList } from './contact-list';
import { ContactSearch } from './contact-search';
import { ContactSkeleton } from './contact-skeleton';
import { FriendsTitle } from './friends-title';

function RecipientList() {
  const { picker, chosen, chooseFriend } = useComposerContext();
  const { data } = useSuspenseQuery(noteRecipientsQuery(readUserSeq()));
  const query = picker.query.trim();
  const people = data.filter((person) => person.name.includes(query));

  if (data.length === 0) {
    return <p className={styles.friendsEmpty}>{WRITE_TEXT.friendsEmpty}</p>;
  }

  return (
    <>
      <FriendsTitle />
      <ContactSearch value={picker.query} onChange={picker.setQuery} />
      <ContactList
        people={people}
        chosenUid={chosen?.uid}
        onSelect={({ name, uid, tone }) => chooseFriend({ name, uid, tone })}
      />
      <ContactEmpty hidden={people.length > 0} />
    </>
  );
}

export function RecipientPicker() {
  return (
    <div className={styles.recipientPicker}>
      <AsyncBoundary
        pendingFallback={
          <>
            <FriendsTitle />
            <ContactSkeleton />
          </>
        }
        errorFallback={({ reset }) => (
          <>
            <FriendsTitle />
            <LoadFailure compact message={WRITE_TEXT.recipientsFailed} onRetry={reset} />
          </>
        )}
      >
        <RecipientList />
      </AsyncBoundary>
    </div>
  );
}
