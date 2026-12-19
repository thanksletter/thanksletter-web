'use client';

import { ConfirmDock, LineField, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef, useState } from 'react';

import { GUEST_PASSWORD_RULE, guestPasswordError } from '@/entities/letter';

import { GUEST_NOTE_TEXT } from '../model/guest-note-text';
import type { GuestNoteSender } from '../model/use-send-guest-note';
import styles from './guest-dialog.module.scss';
import { SendErrorMessage } from './send-error-message';

type GuestPasswordDialogProps = {
  guest: GuestNoteSender;
  onSend: (password: string) => void;
};

export function GuestPasswordDialog({ guest, onSend }: GuestPasswordDialogProps) {
  const [password, setPassword] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { passwordOpen, sending } = guest;
  const valid = guestPasswordError(password) === '';

  const [wasOpen, setWasOpen] = useState(passwordOpen);
  if (wasOpen !== passwordOpen) {
    setWasOpen(passwordOpen);
    if (!passwordOpen) setPassword('');
  }

  useEffect(() => {
    if (passwordOpen) inputRef.current?.focus();
  }, [passwordOpen]);

  const submit = () => {
    if (valid && !sending) onSend(password);
  };

  return (
    <Layer
      open={passwordOpen}
      onClose={guest.closePassword}
      onCancel={(event) => {
        if (sending) event.preventDefault();
      }}
      aria-labelledby="guest-password-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="guest-password-title">
          {GUEST_NOTE_TEXT.passwordTitle}
        </h2>
        <LineField
          className={styles.field}
          ref={inputRef}
          type="password"
          id="guest-password"
          label={GUEST_NOTE_TEXT.passwordLabel}
          autoComplete="off"
          value={password}
          disabled={sending}
          onChange={(event) => setPassword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) submit();
          }}
        />
        <p className={ui.sheetBody}>{GUEST_PASSWORD_RULE}</p>
        <SendErrorMessage message={guest.sendError} />
        <ConfirmDock
          confirmLabel={sending ? GUEST_NOTE_TEXT.creating : GUEST_NOTE_TEXT.createLink}
          cancelDisabled={sending}
          disabled={!valid || sending}
          onCancel={guest.closePassword}
          onConfirm={submit}
        />
      </Sheet>
    </Layer>
  );
}
