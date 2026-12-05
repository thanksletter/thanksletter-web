import { classNames as cx } from '@thanksletter/utils';

import type { RollingNote } from '@/entities/rolling-paper';

import { noteStyle } from '../../model/note-placement';
import { RemoveMark } from '../common/remove-mark';
import styles from '../rolling.module.scss';
import { NoteHandle } from './note-handle';

type PaperNoteProps = {
  note: RollingNote;
  mine: boolean;
  removable: boolean;
  movable: boolean;
  selected: boolean;
  fresh: boolean;
  hidden: boolean;
};

const flag = (on: boolean) => (on ? '' : undefined);

export function PaperNote({
  note,
  mine,
  removable,
  movable,
  selected,
  fresh,
  hidden,
}: PaperNoteProps) {
  return (
    <button
      className={styles.paperNote}
      type="button"
      style={noteStyle(note)}
      hidden={hidden}
      data-id={note.id}
      data-color={note.color}
      data-style={note.style ?? 'note'}
      data-size={note.size ?? 'm'}
      data-mine={flag(mine)}
      data-removable={flag(removable)}
      data-movable={flag(movable)}
      data-selected={flag(selected)}
      data-fresh={flag(fresh)}
    >
      <span className={styles.paperNoteText}>{note.text}</span>
      <span className={cx(styles.paperNoteAuthor, styles.authorLink)} data-author-link="">
        {note.author}
      </span>
      <NoteHandle kind="rotate" />
      <NoteHandle kind="resize" />
      <RemoveMark className={styles.paperNoteRemove} handle="note-remove" label="포스트잇 삭제" />
    </button>
  );
}
