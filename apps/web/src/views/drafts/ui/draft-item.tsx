import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import type { DraftEntry } from '@/entities/letter';
import { DRAFT_PARAM, routes } from '@/shared/config/routes';

import { DRAFTS_TEXT } from '../model/drafts-text';
import styles from './drafts.module.scss';

type DraftItemProps = { draft: DraftEntry; onDelete: () => void };

export function DraftItem({ draft, onDelete }: DraftItemProps) {
  const name = draft.recipientName ?? DRAFTS_TEXT.noRecipient;
  return (
    <div className={cx(ui.listItem, styles.draftsItem)}>
      <Link
        className={styles.draftsLink}
        href={`${routes.write}?${DRAFT_PARAM}=${encodeURIComponent(draft.draftId)}`}
        aria-label={DRAFTS_TEXT.continueLabel(name)}
      >
        <span className={ui.listItemTitle}>{name}</span>
        <span className={ui.listItemSub}>{draft.preview || DRAFTS_TEXT.noPreview}</span>
        <span className={styles.draftsRemove}>{DRAFTS_TEXT.removeOn(draft.removeOn)}</span>
      </Link>
      <button
        className={cx(ui.btn, ui.small, ui.ghost, styles.draftsDelete)}
        type="button"
        aria-label={DRAFTS_TEXT.deleteLabel(name)}
        onClick={onDelete}
      >
        {DRAFTS_TEXT.delete}
      </button>
    </div>
  );
}
