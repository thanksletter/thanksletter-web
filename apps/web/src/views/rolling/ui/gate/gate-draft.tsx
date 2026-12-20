import { Button } from '@thanksletter/ui';
import { useState } from 'react';

import { copyLink } from '@/shared/lib/clipboard';

import styles from '../rolling.module.scss';

type GateDraftProps = { text: string };

export function GateDraft({ text }: GateDraftProps) {
  const [status, setStatus] = useState('');

  async function copy() {
    const copied = await copyLink(text);
    setStatus(
      copied ? '작성하던 내용을 복사했어요.' : '복사하지 못했어요. 내용을 직접 선택해 주세요.',
    );
  }

  return (
    <div className={styles.paperGateDraft}>
      <p className={styles.paperGateDraftLabel} id="gate-draft-label">
        작성하던 내용
      </p>
      <p className={styles.paperGateDraftText} aria-labelledby="gate-draft-label">
        {text}
      </p>
      <Button variant="ghost" size="small" onClick={() => void copy()}>
        내용 복사
      </Button>
      <p className={styles.paperGateDraftLabel} role="status" hidden={status === ''}>
        {status}
      </p>
    </div>
  );
}
