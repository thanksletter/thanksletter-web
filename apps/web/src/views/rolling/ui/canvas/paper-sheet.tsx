import { classNames as cx } from '@thanksletter/utils';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { EditorNote } from './editor-note';
import { PaperNote } from './paper-note';
import { RemoteCursors } from './remote-cursors';

export function PaperSheet() {
  const { cameraApi, state, editor } = useRollingContext();
  const { access, userName } = state;
  const { bindSheet } = cameraApi;
  return (
    <div
      className={cx(styles.paperSheet, styles.paperBg)}
      ref={bindSheet}
      data-background={state.background.paint}
      data-pattern={state.background.pattern}
    >
      <div className={styles.paperNotes}>
        {state.notes.map((note) => (
          <PaperNote
            key={note.id}
            note={note}
            mine={note.author === userName}
            removable={note.author === userName || access.owner}
            movable={access.mine}
            selected={note.id === state.selected}
            fresh={state.fresh.has(note.id)}
            hidden={note.id === editor.session?.editing?.id}
          />
        ))}
        {editor.session && <EditorNote key={editor.session.key} session={editor.session} />}
      </div>
      <RemoteCursors />
    </div>
  );
}
