import { useEffect, useState } from 'react';

import { textLength } from './text-limit';

const LINE_BREAKS: Record<string, string> = { insertLineBreak: '\n', insertParagraph: '\n' };

type TextField = HTMLTextAreaElement | HTMLInputElement;

export function limitInsert(field: TextField, event: InputEvent, limit: number) {
  if (event.isComposing || !event.inputType.startsWith('insert')) return;
  const data =
    event.data ?? event.dataTransfer?.getData('text/plain') ?? LINE_BREAKS[event.inputType] ?? '';
  if (!data) return;
  const { value } = field;
  const start = field.selectionStart ?? value.length;
  const end = field.selectionEnd ?? value.length;
  const room = limit - textLength(value) + textLength(value.slice(start, end));
  const chars = [...data];
  if (chars.length <= room) return;
  event.preventDefault();
  if (room > 0) document.execCommand('insertText', false, chars.slice(0, room).join(''));
}

export function useTextLimit(limit: number) {
  const [field, bindField] = useState<TextField | null>(null);

  useEffect(() => {
    if (!field) return;
    const onBeforeInput = (event: Event) => limitInsert(field, event as InputEvent, limit);
    field.addEventListener('beforeinput', onBeforeInput);
    return () => field.removeEventListener('beforeinput', onBeforeInput);
  }, [field, limit]);

  return bindField;
}
