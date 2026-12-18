import { useCallback, useRef } from 'react';

import { EDITOR_BAR_SPACE, EDITOR_MARGIN } from './constants';

const KEYBOARD_MIN_HEIGHT = 120;

export type EditorSpace = { top: number; bottom: number };

function keyboardOpen() {
  const screen = window.visualViewport;
  return Boolean(screen) && window.innerHeight - (screen?.height ?? 0) > KEYBOARD_MIN_HEIGHT;
}

export function syncEditorBar(bar: HTMLElement | null, shown: boolean, viewportTop: number) {
  if (!bar) return false;
  const raised = shown && keyboardOpen();
  const changed = raised !== bar.hasAttribute('data-keyboard');
  bar.toggleAttribute('data-keyboard', raised);
  if (!raised) return changed;
  const top = Math.max(viewportTop, window.visualViewport?.offsetTop ?? 0);
  const parentTop = bar.offsetParent?.getBoundingClientRect().top ?? 0;
  bar.style.setProperty('--editor-top', `${top - parentTop + EDITOR_MARGIN}px`);
  return changed;
}

export function editorSpace(bar: HTMLElement | null): EditorSpace {
  if (!bar?.hasAttribute('data-keyboard')) return { top: 0, bottom: EDITOR_BAR_SPACE };
  return { top: bar.offsetHeight + EDITOR_MARGIN * 2, bottom: 0 };
}

export function useEditorBar(viewportTop: () => number) {
  const barRef = useRef<HTMLFormElement>(null);
  const bindBar = useCallback((node: HTMLFormElement | null) => {
    barRef.current = node;
  }, []);
  const syncBar = useCallback(
    (shown: boolean) => syncEditorBar(barRef.current, shown, viewportTop()),
    [viewportTop],
  );
  const space = useCallback(() => editorSpace(barRef.current), []);
  return { bindBar, syncBar, space };
}
