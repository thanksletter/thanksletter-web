export const textLength = (text: string) => [...text].length;

export function clampText(text: string, limit: number, caret = text.length) {
  const overflow = textLength(text) - limit;
  if (overflow <= 0) return text;
  const head = [...text.slice(0, caret)];
  return head.slice(0, Math.max(0, head.length - overflow)).join('') + text.slice(caret);
}

type TextField = HTMLTextAreaElement | HTMLInputElement;

export function clampField(field: TextField, limit: number) {
  const { value, selectionEnd } = field;
  const clamped = clampText(value, limit, selectionEnd ?? value.length);
  if (clamped === value) return value;
  const caret = Math.max(0, (selectionEnd ?? value.length) - (value.length - clamped.length));
  field.value = clamped;
  field.setSelectionRange(caret, caret);
  return clamped;
}
