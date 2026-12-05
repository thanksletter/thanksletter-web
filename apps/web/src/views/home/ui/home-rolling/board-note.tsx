import { classNames as cx } from '@thanksletter/utils';

import type { BoardNoteData, BoardNoteSlot } from '../../model/board-notes';
import styles from '../home-page.module.scss';
import { Lines } from '../lines';
import { toneClass } from '../tone-class';

const slotClass: Record<BoardNoteSlot, string | undefined> = {
  1: styles.note1,
  2: styles.note2,
  3: styles.note3,
  4: styles.note4,
  5: styles.note5,
  6: styles.note6,
  7: styles.note7,
};

type BoardNoteProps = {
  note: BoardNoteData;
};

export function BoardNote({ note }: BoardNoteProps) {
  return (
    <li className={cx(styles.note, toneClass[note.tone], slotClass[note.slot])}>
      <p className={styles.noteText}>
        <Lines lines={note.text} />
      </p>
      <p className={styles.noteName}>{note.name}</p>
    </li>
  );
}
