import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './guest-note-page.module.scss';

type GuestNoteShellProps = { children?: ReactNode };

export function GuestNoteShell({ children }: GuestNoteShellProps) {
  return (
    <div className={ui.app}>
      <main id="main" className={cx(ui.appMain, styles.main)}>
        <div className={styles.guest}>{children}</div>
      </main>
    </div>
  );
}
