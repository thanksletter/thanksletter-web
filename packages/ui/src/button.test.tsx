import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Button } from './button';

afterEach(cleanup);

describe('Button', () => {
  it('기본 type은 button이다', () => {
    render(<Button>보내기</Button>);
    expect(screen.getByRole('button', { name: '보내기' })).toHaveAttribute('type', 'button');
  });

  it('disabled면 누를 수 없다', () => {
    render(<Button disabled>보내기</Button>);
    expect(screen.getByRole('button', { name: '보내기' })).toBeDisabled();
  });
});
