'use client';

import { Button, ui } from '@thanksletter/ui';

import type { GuestNoteResult } from '@/features/send-letter';
import { GUEST_NOTE_TEXT, useCopyGuestNote } from '@/features/send-letter';
import { longDate } from '@/shared/lib/date';

import styles from '../write-page.module.scss';

type GuestSentProps = { result: GuestNoteResult };

export function GuestSent({ result }: GuestSentProps) {
  const copy = useCopyGuestNote();

  return (
    <>
      <h1 className={ui.stateTitle}>링크를 만들었어요</h1>
      <p className={ui.stateBody}>링크는 {longDate(result.expiresAt)}까지 열람할 수 있어요.</p>
      <div className={styles.guestRow}>
        <span className={styles.guestLabel}>링크</span>
        <p className={styles.guestValue}>{result.link}</p>
        <Button
          size="small"
          variant="ghost"
          onClick={() => void copy(result.link, GUEST_NOTE_TEXT.linkCopied)}
        >
          {GUEST_NOTE_TEXT.copyLink}
        </Button>
      </div>
      <div className={styles.guestRow}>
        <span className={styles.guestLabel}>비밀번호</span>
        <p className={styles.guestValue}>{result.password}</p>
        <Button
          size="small"
          variant="ghost"
          onClick={() => void copy(result.password, GUEST_NOTE_TEXT.passwordCopied)}
        >
          {GUEST_NOTE_TEXT.copyPassword}
        </Button>
      </div>
      <p className={ui.stateBody}>
        링크와 비밀번호는 서로 다른 방법으로 받는 사람에게 전달해 주세요.
      </p>
      <p className={ui.stateBody}>비밀번호는 이 화면에서만 확인할 수 있어요.</p>
    </>
  );
}
