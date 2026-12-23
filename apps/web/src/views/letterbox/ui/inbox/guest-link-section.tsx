'use client';

import { useLetterboxContext } from '../../model/letterbox-context';
import { SENT_LIST_TEXT } from '../../model/sent-list-text';
import styles from '../letterbox.module.scss';
import { GuestLinkItem } from './guest-link-item';
import { InboxLabel } from './inbox-label';

type GuestLinkSectionProps = { hidden: boolean };

export function GuestLinkSection({ hidden }: GuestLinkSectionProps) {
  const { guestLink } = useLetterboxContext();
  const { notes, failed, hasMore, loadingMore } = guestLink;
  if (hidden) return null;
  if (failed) {
    return (
      <div className={styles.inboxSearchEmpty} role="alert">
        <p>{SENT_LIST_TEXT.loadFailed}</p>
        <button type="button" onClick={guestLink.retry}>
          {SENT_LIST_TEXT.retry}
        </button>
      </div>
    );
  }
  return (
    <>
      <InboxLabel hidden={notes.length === 0}>{SENT_LIST_TEXT.linkTitle}</InboxLabel>
      <div className={styles.inboxGroup}>
        {notes.map((note) => (
          <GuestLinkItem
            key={note.guestNoteSeq}
            note={note}
            onOpen={() => guestLink.openManage(note)}
          />
        ))}
      </div>
      {hasMore && (
        <button
          className={styles.inboxMore}
          type="button"
          disabled={loadingMore}
          onClick={guestLink.loadMore}
        >
          {SENT_LIST_TEXT.more}
        </button>
      )}
    </>
  );
}
