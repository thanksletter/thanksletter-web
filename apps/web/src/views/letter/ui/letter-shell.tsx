import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './letter-page.module.scss';

type LetterShellProps = { children?: ReactNode };

export function LetterShell({ children }: LetterShellProps) {
  return (
    <div className={ui.app} data-screen="R2">
      <main id="main" className={cx(ui.appMain, styles.giftMain)}>
        {children}
      </main>
    </div>
  );
}
