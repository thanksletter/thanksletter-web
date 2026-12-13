import type { ReactNode } from 'react';

import styles from '../rolling.module.scss';

type ZoomButtonProps = { label: string; onClick: () => void; children: ReactNode };

export function ZoomButton({ label, onClick, children }: ZoomButtonProps) {
  return (
    <button className={styles.paperZoomBtn} type="button" aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}
