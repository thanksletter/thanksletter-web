'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { draftListQuery } from '@/entities/letter';
import { readUserSeq } from '@/entities/user';
import { DeleteDraftDialog, useDeleteDraft } from '@/features/delete-draft';

import { DRAFTS_TEXT } from '../model/drafts-text';
import { DraftItem } from './draft-item';
import styles from './drafts.module.scss';
import { DraftsEmpty } from './drafts-empty';

export function DraftsContent() {
  const { data: drafts } = useSuspenseQuery(draftListQuery(String(readUserSeq())));
  const { openDelete, dialog } = useDeleteDraft();

  return (
    <div className={styles.drafts}>
      <h1 className={ui.visuallyHidden}>{DRAFTS_TEXT.title}</h1>
      {drafts.length === 0 ? (
        <DraftsEmpty />
      ) : (
        <div className={cx(ui.list, styles.draftsList)}>
          {drafts.map((draft) => (
            <DraftItem
              key={draft.draftId}
              draft={draft}
              onDelete={() => openDelete(draft.draftId)}
            />
          ))}
        </div>
      )}
      <DeleteDraftDialog {...dialog} />
    </div>
  );
}
