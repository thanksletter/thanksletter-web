'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { AsyncBoundary } from '@thanksletter/ui/async-boundary';

import { noteRecipientsQuery } from '@/entities/friend';
import { readUserSeq } from '@/entities/user';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';
import { ContactEmpty } from './contact-empty';
import { ContactList } from './contact-list';
import { ContactSearch } from './contact-search';
import { ContactSkeleton } from './contact-skeleton';

function RecipientList() {
  const { picker, chosen, chooseFriend } = useComposerContext();
  const { data } = useSuspenseQuery(noteRecipientsQuery(readUserSeq()));
  const query = picker.query.trim();
  const people = data.filter((person) => person.name.includes(query));

  return (
    <>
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
  const { picker } = useComposerContext();

  return (
    <div className={styles.recipientPicker}>
      <ContactSearch value={picker.query} onChange={picker.setQuery} />
      <AsyncBoundary
        pendingFallback={<ContactSkeleton />}
        errorFallback={({ reset }) => (
          <div>
            <p role="alert">{WRITE_TEXT.recipientsFailed}</p>
            <button type="button" onClick={reset}>
              {WRITE_TEXT.retry}
            </button>
          </div>
        )}
      >
        <RecipientList />
      </AsyncBoundary>
    </div>
  );
}
