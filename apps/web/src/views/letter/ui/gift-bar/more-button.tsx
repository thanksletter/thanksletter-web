import { MoreIcon } from '@thanksletter/ui';
import type { Ref } from 'react';

import styles from '../letter-page.module.scss';

type MoreButtonProps = { ref: Ref<HTMLButtonElement>; expanded: boolean; onClick: () => void };

export function MoreButton({ ref, expanded, onClick }: MoreButtonProps) {
  return (
    <button
      ref={ref}
      className={styles.giftMore}
      type="button"
      aria-label="더보기"
      aria-expanded={expanded}
      onClick={onClick}
    >
      <MoreIcon />
    </button>
  );
}
