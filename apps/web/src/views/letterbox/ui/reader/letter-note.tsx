import styles from '../letterbox.module.scss';

type LetterNoteProps = { note: string };

export function LetterNote({ note }: LetterNoteProps) {
  return (
    <p className={styles.inboxLetterNote} hidden={!note}>
      {note}
    </p>
  );
}
