import { MailIcon } from '@thanksletter/ui';

import { type Tab } from '../../model/letterbox';
import styles from '../letterbox.module.scss';

type ReaderPickProps = { tab: Tab };

export function ReaderPick({ tab }: ReaderPickProps) {
  return (
    <div className={styles.inboxPick}>
      <span className={styles.inboxPickMark}>
        <MailIcon />
      </span>
      <p className={styles.inboxPickText}>
        {tab === 'sent' ? '확인할 편지를 선택해 주세요' : '읽을 편지를 선택해 주세요'}
      </p>
    </div>
  );
}
