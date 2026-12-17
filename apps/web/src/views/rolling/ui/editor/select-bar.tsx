import { Button } from '@thanksletter/ui';

import { CURSOR_OFFSET } from '../../model/constants';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { SwatchList } from './swatch-list';

export function SelectBar() {
  const { state, actions, editor } = useRollingContext();
  const note = state.notes.find((item) => item.id === state.selected) ?? null;
  return (
    <div className={styles.paperSelectBar} hidden={!state.selectBar} data-paper-toolbar>
      <SwatchList label="포스트잇 색" value={note?.color ?? null} onPick={actions.recolor} />
      <Button
        variant="ghost"
        size="small"
        onClick={() => {
          if (note) editor.open({ x: note.x + CURSOR_OFFSET, y: note.y + CURSOR_OFFSET }, note);
        }}
      >
        수정하기
      </Button>
      <Button
        variant="ghost"
        size="small"
        onClick={() => {
          if (note) actions.remove(note);
          state.select(null);
        }}
      >
        삭제
      </Button>
    </div>
  );
}
