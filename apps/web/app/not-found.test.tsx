import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import NotFound from './not-found';

it('없는 주소 화면에서 홈으로 이동할 수 있다', () => {
  render(<NotFound />);

  expect(screen.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute('href', '/');
});
