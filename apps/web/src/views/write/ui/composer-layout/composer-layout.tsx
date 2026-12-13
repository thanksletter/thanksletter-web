import type { ReactNode } from 'react';

import type { Step } from '../../model/types';
import styles from '../write-page.module.scss';

type ComposerLayoutProps = { step: Step; preview: boolean; children: ReactNode };

export function ComposerLayout({ step, preview, children }: ComposerLayoutProps) {
  return (
    <div className={styles.composer} data-step={step} data-preview={preview ? '' : undefined}>
      {children}
    </div>
  );
}
