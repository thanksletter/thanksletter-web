import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { RollingNote } from '@/entities/rolling-paper';

import styles from '../rolling.module.scss';

type NoteDetailProps = { note: RollingNote | null; linked: boolean; onAuthor: () => void };

export function NoteDetail({ note, linked, onAuthor }: NoteDetailProps) {
  const author = note?.author ?? '';
  return (
    <div
      className={cx(styles.paperNote, styles.paperNoteLarge)}
      data-color={note?.color ?? 'yellow'}
    >
      <p className={styles.paperNoteText}>{note?.text}</p>
      <p className={styles.paperNoteAuthor} id="note-title">
        <span hidden={linked}>{author}</span>
        <button
          className={cx(ui.link, styles.paperAuthorLink)}
          type="button"
          hidden={!linked}
          aria-label={`${author} 님의 롤링 페이퍼 보기`}
          onClick={onAuthor}
        >
          {author}
        </button>
      </p>
    </div>
  );
}
