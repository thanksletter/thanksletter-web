'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { fetchNoteRecipients, noteRecipientsKey } from '@/entities/friend';
import { readUserSeq } from '@/entities/user';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { ContactEmpty } from './contact-empty';
import { ContactList } from './contact-list';
import { ContactSearch } from './contact-search';

export function RecipientPicker() {
  const { picker, chosen, choose, step } = useComposerContext();
  const recipients = useQuery({
    queryKey: noteRecipientsKey(readUserSeq()),
    queryFn: fetchNoteRecipients,
    enabled: step === 'recipient',
    retry: false,
  });
  const { refetch } = recipients;
  useEffect(() => {
    if (picker.open) void refetch({ cancelRefetch: false });
  }, [picker.open, refetch]);
  const query = picker.query.trim();
  const people = (recipients.data ?? []).filter((person) => person.name.includes(query));

  return (
    <div className={styles.recipientPicker}>
      <ContactSearch inputRef={picker.searchRef} value={picker.query} onChange={picker.setQuery} />
      {recipients.isFetching || (recipients.isPending && !recipients.isPaused) ? (
        <p role="status">친구 목록을 불러오는 중이에요</p>
      ) : recipients.isError || recipients.isPaused ? (
        <div>
          <p role="alert">친구 목록을 불러오지 못했어요</p>
          <button type="button" onClick={() => void recipients.refetch()}>
            다시 시도
          </button>
        </div>
      ) : (
        <>
          <ContactList
            people={people}
            chosenUid={chosen?.uid}
            onSelect={({ name, uid, tone }) => choose({ name, uid, tone })}
          />
          <ContactEmpty hidden={people.length > 0} />
        </>
      )}
    </div>
  );
}
