import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ComposerContext } from '../../model/composer-context';
import type { Composer } from '../../model/use-composer';
import { BodyQuestion } from './body-question';

function renderBody(body = '') {
  const changeBody = vi.fn();
  const composer = { chosen: null, body, changeBody } as unknown as Composer;
  render(
    <ComposerContext value={composer}>
      <BodyQuestion />
    </ComposerContext>,
  );
  return { changeBody, field: screen.getByRole('textbox') };
}

describe('BodyQuestion', () => {
  afterEach(cleanup);

  it('이모지 600개를 붙여 넣어도 모두 유지한다', () => {
    const { changeBody, field } = renderBody();
    const emoji = '😀'.repeat(600);

    fireEvent.change(field, { target: { value: emoji } });

    expect(field).not.toHaveAttribute('maxlength');
    expect(changeBody).toHaveBeenLastCalledWith(emoji);
  });

  it('한글 조합을 마치면 1,000자를 넘은 글자를 제외한다', () => {
    const { changeBody, field } = renderBody('가'.repeat(1001));

    (field as HTMLTextAreaElement).setSelectionRange(1001, 1001);
    fireEvent.compositionEnd(field);

    expect(changeBody).toHaveBeenLastCalledWith('가'.repeat(1000));
  });

  it('본문 길이에 맞춰 입력란 높이를 늘린다', () => {
    const scrollHeight = vi
      .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(640);

    const { field } = renderBody('줄\n'.repeat(30));

    expect(field.style.height).toBe('640px');
    scrollHeight.mockRestore();
  });
});
