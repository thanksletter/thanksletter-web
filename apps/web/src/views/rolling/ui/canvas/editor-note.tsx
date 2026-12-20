import { classNames as cx } from '@thanksletter/utils';

import { TEXT_LIMIT } from '../../model/constants';
import { noteStyle } from '../../model/note-placement';
import { useRollingContext } from '../../model/rolling-context';
import type { EditorSession } from '../../model/use-note-editor';
import styles from '../rolling.module.scss';
import { EditorText } from './editor-text';

type EditorNoteProps = { session: EditorSession };

export function EditorNote({ session }: EditorNoteProps) {
  const { editor, state } = useRollingContext();
  const { bindNote } = editor;
  return (
    <div
      className={cx(styles.paperNote, styles.paperEditorNote)}
      ref={bindNote}
      inert={editor.saving}
      style={noteStyle(session)}
      data-ref="editor-note"
      data-color={editor.color}
      data-style={editor.style}
      data-size={editor.size}
      onPointerDown={editor.startDrag}
    >
      <EditorText limit={TEXT_LIMIT} />
      <p className={styles.paperNoteAuthor}>
        <span>{state.userName}</span>
      </p>
      <span
        className={cx(styles.paperHandle, styles.paperHandleResize, styles.paperEditorResize)}
        aria-label="크기 조절"
        data-handle="editor-resize"
        onPointerDown={editor.startResize}
      />
    </div>
  );
}
