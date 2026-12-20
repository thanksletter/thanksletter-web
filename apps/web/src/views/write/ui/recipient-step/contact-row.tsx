import { Avatar, type AvatarTone, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Friend } from '@/entities/friend';

import styles from '../write-page.module.scss';

type ContactRowProps = { person: Friend; selected: boolean; onSelect: () => void };

export function ContactRow({ person, selected, onSelect }: ContactRowProps) {
  return (
    <button
      className={cx(ui.listItem, styles.listItem)}
      type="button"
      role="option"
      aria-checked={selected}
      aria-selected={selected}
      onClick={onSelect}
    >
      <Avatar tone={person.tone as AvatarTone}>{person.name.slice(0, 1)}</Avatar>
      <span className={ui.listItemBody}>
        <span className={ui.listItemTitle}>{person.name}</span>
        <span className={ui.listItemSub} hidden={!person.sub}>
          {person.sub}
        </span>
      </span>
      <span className={ui.radio} aria-hidden="true" />
    </button>
  );
}
