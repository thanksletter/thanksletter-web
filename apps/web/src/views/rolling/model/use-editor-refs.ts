import { useCallback, useRef } from 'react';

export function useEditorRefs() {
  const noteRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const bindNote = useCallback((node: HTMLDivElement | null) => {
    noteRef.current = node;
  }, []);
  const bindText = useCallback((node: HTMLTextAreaElement | null) => {
    textRef.current = node;
  }, []);
  const focusText = useCallback(() => textRef.current?.focus({ preventScroll: true }), []);

  return { noteRef, textRef, bindNote, bindText, focusText };
}
