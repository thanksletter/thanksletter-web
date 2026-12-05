import { miniNotes } from '../../model/mini-notes';
import styles from '../home-page.module.scss';
import { MiniNote } from './mini-note';

export function RollingScreen() {
  return (
    <>
      <p className={styles.screenTitle}>도윤 팀장님께</p>
      <div className={styles.miniBoard}>
        {miniNotes.map((note) => (
          <MiniNote key={note.name} note={note} />
        ))}
      </div>
    </>
  );
}
