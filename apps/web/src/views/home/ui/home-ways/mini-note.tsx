import { classNames as cx } from '@thanksletter/utils';

import type { MiniNoteData } from '../../model/mini-notes';
import styles from '../home-page.module.scss';
import { toneClass } from '../tone-class';

type MiniNoteProps = {
  note: MiniNoteData;
};

export function MiniNote({ note }: MiniNoteProps) {
  return (
    <span className={cx(styles.miniNote, toneClass[note.tone])}>
      <span className={styles.miniText}>{note.text}</span>
      <span className={styles.miniName}>{note.name}</span>
    </span>
  );
}
