import { ChevronSmallIcon } from '@thanksletter/ui';

import { notificationDate } from '@/entities/notification';

import { type InquirySummary, inquiryTypeLabel } from '../model/inquiry-list';
import styles from './inquiry.module.scss';
import { InquiryRowDetail } from './inquiry-row-detail';

type InquiryRowProps = { inquiry: InquirySummary; open: boolean; onToggle: () => void };

export function InquiryRow({ inquiry, open, onToggle }: InquiryRowProps) {
  const panelId = `inquiry-${inquiry.inquirySeq}`;
  return (
    <li className={styles.inquiryItem} data-open={open ? '' : undefined}>
      <button
        className={styles.inquiryItemHead}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className={styles.inquiryItemText}>
          <span className={styles.inquiryItemMeta}>
            {inquiryTypeLabel(inquiry.type)} · {notificationDate(inquiry.createdAt)}
          </span>
          <span className={styles.inquiryItemTitle}>{inquiry.title}</span>
        </span>
        <span className={styles.inquiryStatus} data-answered={inquiry.answered ? '' : undefined}>
          {inquiry.answered ? '답변 완료' : '답변 대기'}
        </span>
        <ChevronSmallIcon className={styles.inquiryChevron} />
      </button>
      {open && <InquiryRowDetail inquirySeq={inquiry.inquirySeq} panelId={panelId} />}
    </li>
  );
}
