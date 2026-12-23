'use client';

import { Button, ShareIcon, ui } from '@thanksletter/ui';

import type { GuestNoteResult } from '@/features/send-letter';
import { GUEST_NOTE_TEXT, useCopyGuestNote, useShareGuestNote } from '@/features/send-letter';
import { longDate } from '@/shared/lib/date';

import styles from '../write-page.module.scss';
import { GuestResultRow } from './guest-result-row';

type GuestSentProps = { result: GuestNoteResult };

export function GuestSent({ result }: GuestSentProps) {
  const { password } = result;
  const copy = useCopyGuestNote();
  const share = useShareGuestNote();

  return (
    <>
      <h1 className={ui.stateTitle}>{GUEST_NOTE_TEXT.resultTitle}</h1>
      <p className={ui.stateBody}>
        {GUEST_NOTE_TEXT.resultGuide}
        <br />
        {GUEST_NOTE_TEXT.resultExpiry(longDate(result.expiresAt))}
      </p>
      <GuestResultRow
        label={GUEST_NOTE_TEXT.linkLabel}
        value={result.link}
        copyLabel={GUEST_NOTE_TEXT.copyLink}
        singleLine
        onCopy={() => void copy(result.link, GUEST_NOTE_TEXT.linkCopied)}
      />
      {password !== null && (
        <GuestResultRow
          label={GUEST_NOTE_TEXT.passwordLabel}
          value={password}
          copyLabel={GUEST_NOTE_TEXT.copyPassword}
          onCopy={() => void copy(password, GUEST_NOTE_TEXT.passwordCopied)}
        />
      )}
      <p className={styles.guestNote}>
        {password === null ? GUEST_NOTE_TEXT.resultNote : GUEST_NOTE_TEXT.resultPasswordNote}
      </p>
      <Button block className={styles.guestShare} onClick={() => void share(result.link)}>
        <ShareIcon />
        {GUEST_NOTE_TEXT.share}
      </Button>
    </>
  );
}
