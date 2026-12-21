import { textLength } from '@/shared/lib/text-limit';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { EditorActions } from './editor-actions';
import { EditorCount } from './editor-count';
import { SizeOptions } from './size-options';
import { StyleOptions } from './style-options';
import { SwatchList } from './swatch-list';

export function NoteEditorBar() {
  const { editor } = useRollingContext();
  const { bindBar } = editor;
  return (
    <form
      ref={bindBar}
      className={styles.paperEditor}
      hidden={!editor.session}
      data-paper-toolbar
      onSubmit={(event) => {
        event.preventDefault();
        editor.save();
      }}
    >
      <div className={styles.paperEditorBar} inert={editor.saving}>
        <StyleOptions value={editor.style} onPick={editor.setStyle} />
        <SizeOptions value={editor.size} onPick={editor.setSize} />
        <SwatchList label="종이 색" value={editor.color} onPick={editor.setColor} />
        <EditorCount count={textLength(editor.text)} />
        <EditorActions
          canSave={Boolean(editor.text.trim()) && !editor.saving}
          onCancel={editor.close}
          onSave={editor.save}
        />
      </div>
    </form>
  );
}
