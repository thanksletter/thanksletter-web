import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TermsConsent } from './terms-consent';

const renderConsent = () => {
  const onAgree = vi.fn();
  render(<TermsConsent onAgree={onAgree} onClose={vi.fn()} />);
  return onAgree;
};

const agreeButton = () => screen.getByRole('button', { name: '동의하고 시작하기' });

describe('TermsConsent', () => {
  afterEach(cleanup);

  it('만 14세 이상임을 확인하지 않으면 동의할 수 없다.', () => {
    const onAgree = renderConsent();

    fireEvent.click(agreeButton());

    expect(agreeButton()).toBeDisabled();
    expect(onAgree).not.toHaveBeenCalled();
  });

  it('만 14세 이상임을 확인하면 동의할 수 있다.', () => {
    const onAgree = renderConsent();

    fireEvent.click(screen.getByRole('checkbox', { name: '만 14세 이상이에요' }));
    fireEvent.click(agreeButton());

    expect(onAgree).toHaveBeenCalledOnce();
  });
});
