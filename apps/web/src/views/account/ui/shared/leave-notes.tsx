import styles from '../account.module.scss';

type LeaveNotesProps = { notes: string[] };

export function LeaveNotes({ notes }: LeaveNotesProps) {
  return (
    <ul className={styles.leaveNotes}>
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
}
