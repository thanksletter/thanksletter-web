'use client';

import { Button, CopyIcon, Dock, ShareIcon, TrashIcon, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import {
  GUEST_NOTE_TEXT,
  guestNoteLink,
  useCopyGuestNote,
  useShareGuestNote,
} from '@/features/send-letter';
import { longDate } from '@/shared/lib/date';

import { useLetterboxContext } from '../../model/letterbox-context';
import { SENT_LIST_TEXT } from '../../model/sent-list-text';
import styles from '../letterbox.module.scss';

export function GuestLinkDialog() {
  const { guestLink } = useLetterboxContext();
  const { selected, manageOpen, closeManage, askDelete } = guestLink;
  const copy = useCopyGuestNote();
  const share = useShareGuestNote();

  return (
    <Layer
      open={manageOpen}
      onClose={closeManage}
      data-name="guest-link"
      aria-label={SENT_LIST_TEXT.manageLabel}
    >
      {selected && (
        <Sheet panel>
          <h2 className={ui.sheetTitle}>{SENT_LIST_TEXT.linkTitle}</h2>
          <p className={ui.sheetBody}>
            {GUEST_NOTE_TEXT.resultExpiry(longDate(selected.expiresAt))}
          </p>
          <div className={styles.linkActions}>
            <button
              className={styles.linkAction}
              type="button"
              onClick={() => {
                closeManage();
                void share(guestNoteLink(selected.linkToken));
              }}
            >
              <ShareIcon className={styles.linkActionIcon} />
              {GUEST_NOTE_TEXT.share}
            </button>
            <button
              className={styles.linkAction}
              type="button"
              onClick={() => {
                closeManage();
                void copy(guestNoteLink(selected.linkToken), GUEST_NOTE_TEXT.linkCopied);
              }}
            >
              <CopyIcon className={styles.linkActionIcon} />
              {GUEST_NOTE_TEXT.copyLink}
            </button>
            <button
              className={cx(styles.linkAction, styles.linkActionDanger)}
              type="button"
              onClick={askDelete}
            >
              <TrashIcon className={styles.linkActionIcon} />
              {SENT_LIST_TEXT.deleteLink}
            </button>
          </div>
          <p className={ui.sheetBody}>{SENT_LIST_TEXT.deleteNote}</p>
          <Dock>
            <Button block variant="ghost" onClick={closeManage}>
              {SENT_LIST_TEXT.close}
            </Button>
          </Dock>
        </Sheet>
      )}
    </Layer>
  );
}
