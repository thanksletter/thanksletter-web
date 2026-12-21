import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ComposerContext } from '../../model/composer-context';
import type { Composer } from '../../model/use-composer';
import { LetterPreview } from './letter-preview';

const composer = {
  userName: '채원',
  chosen: { name: '민서' },
  body: '고마워요',
  sign: { sign: '채원' },
  photos: { urls: [] },
  closePreview: vi.fn(),
} as unknown as Composer;

describe('LetterPreview', () => {
  afterEach(cleanup);

  it('열면 닫기 버튼으로 초점을 옮기고 닫으면 원래 버튼으로 돌려준다', () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();

    const { unmount } = render(
      <ComposerContext value={composer}>
        <LetterPreview />
      </ComposerContext>,
    );
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();

    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });
});
