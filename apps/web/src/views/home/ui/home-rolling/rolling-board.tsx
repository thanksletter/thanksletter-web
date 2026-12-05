import { classNames as cx } from '@thanksletter/utils';

import { boardNotes } from '../../model/board-notes';
import styles from '../home-page.module.scss';
import { BoardNote } from './board-note';
import { BoardPeople } from './board-people';

export function RollingBoard() {
  return (
    <div className={cx(styles.board, styles.reveal)} data-reveal>
      <p className={styles.boardTitle}>도윤 팀장님, 1년 동안 고마웠어요</p>
      <ul className={styles.notes}>
        {boardNotes.map((note) => (
          <BoardNote key={note.name} note={note} />
        ))}
      </ul>
      <img
        className={cx(styles.boardPlane, styles.planeFloat)}
        src="/images/mascot/plane-note.svg"
        alt=""
        width={182}
        height={141}
        loading="lazy"
      />
      <BoardPeople />
    </div>
  );
}
