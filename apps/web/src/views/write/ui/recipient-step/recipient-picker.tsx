'use client';

import { readPeople } from '@/entities/friend';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { ContactEmpty } from './contact-empty';
import { ContactList } from './contact-list';
import { ContactSearch } from './contact-search';
import { DirectOpenRow } from './direct-open-row';

export function RecipientPicker() {
  const { picker, chosen, choose, openDirect } = useComposerContext();
  const query = picker.query.trim();
  const people = readPeople().filter((person) => !query || person.name.includes(query));

  return (
    <div className={styles.recipientPicker}>
      <ContactSearch inputRef={picker.searchRef} value={picker.query} onChange={picker.setQuery} />
      <ContactList
        people={people}
        chosenUid={chosen?.uid}
        onSelect={({ name, uid, tone }) => choose({ name, uid, tone })}
      />
      <ContactEmpty hidden={people.length > 0} />
      <DirectOpenRow onClick={openDirect} />
    </div>
  );
}
