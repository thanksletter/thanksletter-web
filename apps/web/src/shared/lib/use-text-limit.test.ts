import { afterEach, describe, expect, it, vi } from 'vitest';

import { limitInsert } from './use-text-limit';

function fieldWith(value: string, caret = value.length) {
  const field = document.createElement('textarea');
  field.value = value;
  field.setSelectionRange(caret, caret);
  return field;
}

const insert = (data: string | null, isComposing = false, inputType = 'insertFromPaste') =>
  Object.assign(new Event('beforeinput', { cancelable: true }), {
    data,
    inputType,
    isComposing,
    dataTransfer: null,
  }) as unknown as InputEvent;

describe('limitInsert', () => {
  afterEach(() => vi.restoreAllMocks());

  it('남은 글자 수만큼만 붙여 넣는다', () => {
    const execCommand = vi.fn(() => true);
    document.execCommand = execCommand;
    const event = insert('😀'.repeat(5));

    limitInsert(fieldWith('가'.repeat(7)), event, 10);

    expect(event.defaultPrevented).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('insertText', false, '😀'.repeat(3));
  });

  it('남은 글자 수 안의 입력은 그대로 둔다', () => {
    const event = insert('고마워');

    limitInsert(fieldWith('가'), event, 10);

    expect(event.defaultPrevented).toBe(false);
  });

  it('한글을 조합하는 중에는 막지 않는다', () => {
    const event = insert('가'.repeat(20), true);

    limitInsert(fieldWith('가'.repeat(10)), event, 10);

    expect(event.defaultPrevented).toBe(false);
  });

  it('글자 수가 가득 차면 줄바꿈을 막는다', () => {
    const execCommand = vi.fn(() => true);
    document.execCommand = execCommand;
    const event = insert(null, false, 'insertLineBreak');

    limitInsert(fieldWith('가'.repeat(10)), event, 10);

    expect(event.defaultPrevented).toBe(true);
    expect(execCommand).not.toHaveBeenCalled();
  });
});
