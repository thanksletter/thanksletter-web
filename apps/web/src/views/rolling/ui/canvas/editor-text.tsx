import { useCallback, useEffect } from 'react';

import { clampField } from '@/shared/lib/text-limit';
import { useTextLimit } from '@/shared/lib/use-text-limit';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

type EditorTextProps = { limit: number };

export function EditorText({ limit }: EditorTextProps) {
  const { editor } = useRollingContext();
  const { focusText, bindText, saving } = editor;
  const bindLimit = useTextLimit(limit);
  const bindField = useCallback(
    (node: HTMLTextAreaElement | null) => {
      bindText(node);
      bindLimit(node);
    },
    [bindText, bindLimit],
  );

  useEffect(() => {
    if (!saving) focusText();
  }, [focusText, saving]);

  return (
    <textarea
      className={styles.paperEditorText}
      ref={bindField}
      readOnly={saving}
      placeholder="한마디 남겨 주세요"
      aria-label="남길 말"
      data-ref="editor-text"
      value={editor.text}
      onChange={(event) => {
        const composing = (event.nativeEvent as InputEvent).isComposing;
        editor.setText(composing ? event.target.value : clampField(event.target, limit));
      }}
      onCompositionEnd={(event) => editor.setText(clampField(event.currentTarget, limit))}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        if (!(event.altKey || event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        editor.save();
      }}
    />
  );
}
