import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Friend } from '@/entities/friend';

import styles from '../write-page.module.scss';
import { ContactRow } from './contact-row';

type ContactListProps = {
  people: Friend[];
  chosenUid?: string;
  onSelect: (person: Friend) => void;
};

export function ContactList({ people, chosenUid, onSelect }: ContactListProps) {
  return (
    <div className={cx(ui.list, styles.list)} role="listbox" aria-label="받는 사람">
      {people.map((person) => (
        <ContactRow
          key={person.uid}
          person={person}
          selected={chosenUid === person.uid}
          onSelect={() => onSelect(person)}
        />
      ))}
    </div>
  );
}
