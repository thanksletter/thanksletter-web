import { LinkIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { SentGuestNoteSummary } from '@/entities/letter';
import { shortDate } from '@/shared/lib/date';

import { SENT_LIST_TEXT } from '../../model/sent-list-text';
import styles from '../letterbox.module.scss';

type GuestLinkItemProps = { note: SentGuestNoteSummary; onOpen: () => void };

export function GuestLinkItem({ note, onOpen }: GuestLinkItemProps) {
  return (
    <div className={styles.inboxItemWrap}>
      <button className={styles.inboxItem} type="button" aria-haspopup="dialog" onClick={onOpen}>
        <span className={cx(ui.avatar, styles.inboxAvatar, styles.inboxLinkAvatar)}>
          <LinkIcon className={styles.inboxLinkIcon} />
        </span>
        <span className={styles.inboxItemBody}>
          <span className={styles.inboxItemName}>{SENT_LIST_TEXT.linkTitle}</span>
          <span className={styles.inboxItemPreview}>{note.preview}</span>
        </span>
        <span className={styles.inboxItemMeta}>
          <span className={cx(ui.badge, ui.status)} data-tone="blue">
            {SENT_LIST_TEXT.waitingReply}
          </span>
          <span className={styles.inboxItemDate}>
            {SENT_LIST_TEXT.expiry(shortDate(note.expiresAt))}
          </span>
        </span>
      </button>
    </div>
  );
}
