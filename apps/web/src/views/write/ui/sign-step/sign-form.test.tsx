import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SignForm } from './sign-form';

function renderForm() {
  const onApply = vi.fn();
  render(
    <SignForm
      hidden={false}
      inputRef={{ current: null }}
      value="가람"
      onChange={vi.fn()}
      onApply={onApply}
      onCancel={vi.fn()}
    />,
  );
  return { onApply, input: screen.getByLabelText('서명') };
}

describe('SignForm', () => {
  afterEach(cleanup);

  it('서버와 같은 10자까지만 입력할 수 있다', () => {
    expect(renderForm().input).toHaveAttribute('maxLength', '10');
  });

  it('한글을 조합하는 중에 Enter를 누르면 완료하지 않는다', () => {
    const { input, onApply } = renderForm();

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onApply).toHaveBeenCalledTimes(1);
  });
});
