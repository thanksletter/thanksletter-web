import { ChevronDownIcon } from '@thanksletter/ui';

import type { Recipient } from '../../model/types';
import styles from '../write-page.module.scss';
import { RecipientChosen } from './recipient-chosen';

type RecipientSelectProps = { chosen: Recipient | null; open: boolean; onToggle: () => void };

export function RecipientSelect({ chosen, open, onToggle }: RecipientSelectProps) {
  return (
    <button
      className={styles.recipientSelect}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-labelledby="recipient-title"
      onClick={onToggle}
    >
      <span>
        {chosen ? (
          <RecipientChosen recipient={chosen} />
        ) : (
          <span className={styles.recipientPlaceholder}>친구에서 선택하기</span>
        )}
      </span>
      <ChevronDownIcon className={styles.recipientChevron} />
    </button>
  );
}
