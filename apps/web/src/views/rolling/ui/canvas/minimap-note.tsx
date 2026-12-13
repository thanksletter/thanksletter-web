import { PAPER_SIZE, type RollingNote } from '@/entities/rolling-paper';

import { NOTE_HEIGHT, NOTE_WIDTH } from '../../model/constants';
import { percent } from '../../model/use-minimap';
import styles from '../rolling.module.scss';

type MinimapNoteProps = { note: RollingNote; mine: boolean };

export function MinimapNote({ note, mine }: MinimapNoteProps) {
  return (
    <span
      className={styles.mapNote}
      data-color={note.color}
      data-mine={mine ? '' : undefined}
      style={{
        left: percent(note.x, PAPER_SIZE.width),
        top: percent(note.y, PAPER_SIZE.height),
        width: percent(note.width ?? NOTE_WIDTH, PAPER_SIZE.width),
        height: percent(NOTE_HEIGHT * 0.8, PAPER_SIZE.height),
      }}
    />
  );
}
