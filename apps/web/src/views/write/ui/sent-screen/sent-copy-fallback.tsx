import { CopyFallback } from '@thanksletter/ui';
import type { RefObject } from 'react';

import styles from '../write-page.module.scss';

type SentCopyFallbackProps = {
  failed: boolean;
  link: string;
  fieldRef: RefObject<HTMLInputElement | null>;
};

export function SentCopyFallback({ failed, link, fieldRef }: SentCopyFallbackProps) {
  return (
    <>
      <p className={styles.composerSentCopied} role="status" hidden={!failed}>
        {failed ? '링크를 복사하지 못했어요. 아래 링크를 직접 선택해 복사해 주세요.' : ''}
      </p>
      <CopyFallback ref={fieldRef} aria-label="편지 링크" hidden={!failed} value={link} />
    </>
  );
}
