import { useEffect } from 'react';

import { clampText } from '@/shared/lib/text-limit';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

type EditorTextProps = { limit: number };

export function EditorText({ limit }: EditorTextProps) {
  const { editor } = useRollingContext();
  const { focusText, bindText, saving } = editor;

  useEffect(() => {
    if (!saving) focusText();
  }, [focusText, saving]);

  return (
    <textarea
      className={styles.paperEditorText}
      ref={bindText}
      readOnly={saving}
      placeholder="한마디 남겨 주세요"
      aria-label="남길 말"
      data-ref="editor-text"
      value={editor.text}
      onChange={(event) => {
        const { value, selectionEnd } = event.target;
        const composing = (event.nativeEvent as InputEvent).isComposing;
        editor.setText(composing ? value : clampText(value, limit, selectionEnd));
      }}
      onCompositionEnd={(event) => {
        const { value, selectionEnd } = event.currentTarget;
        editor.setText(clampText(value, limit, selectionEnd));
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        if (!(event.altKey || event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        editor.save();
      }}
    />
  );
}
