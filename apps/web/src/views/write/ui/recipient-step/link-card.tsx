import { Button, LinkIcon } from '@thanksletter/ui';

import { GUEST_NOTE_TEXT } from '@/features/send-letter';

import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';

type LinkCardProps = { onChoose: () => void };

export function LinkCard({ onChoose }: LinkCardProps) {
  return (
    <section className={styles.linkCard}>
      <div className={styles.linkCardHead}>
        <span className={styles.linkCardMark}>
          <LinkIcon />
        </span>
        <div>
          <h2 className={styles.linkCardTitle}>{WRITE_TEXT.linkTitle}</h2>
          <p className={styles.linkCardBody}>{WRITE_TEXT.linkBody}</p>
        </div>
      </div>
      <Button block onClick={onChoose}>
        {GUEST_NOTE_TEXT.chooseLink}
      </Button>
    </section>
  );
}
