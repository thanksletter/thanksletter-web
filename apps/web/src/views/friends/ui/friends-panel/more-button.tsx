import { ChevronSmallIcon } from '@thanksletter/ui';
import type { MouseEvent } from 'react';

import styles from '../friends-page.module.scss';

type MoreButtonProps = { name: string; expanded: boolean; onClick: (event: MouseEvent) => void };

export function MoreButton({ name, expanded, onClick }: MoreButtonProps) {
  return (
    <button
      className={styles.peopleMore}
      type="button"
      aria-label={`${name} 메뉴`}
      aria-haspopup="menu"
      aria-expanded={expanded}
      data-friend-more=""
      onClick={onClick}
    >
      <ChevronSmallIcon className={styles.peopleMoreIcon} />
    </button>
  );
}
