'use client';

import { ConfirmDock, LineField, Switch, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { useEffect, useRef, useState } from 'react';

import { GUEST_PASSWORD_RULE, guestPasswordError } from '@/entities/letter';

import { GUEST_NOTE_TEXT } from '../model/guest-note-text';
import type { GuestNoteSender } from '../model/use-send-guest-note';
import styles from './guest-dialog.module.scss';
import { SendErrorMessage } from './send-error-message';

type GuestPasswordDialogProps = {
  guest: GuestNoteSender;
  onSend: (password: string | null) => void;
};

export function GuestPasswordDialog({ guest, onSend }: GuestPasswordDialogProps) {
  const [withPassword, setWithPassword] = useState(false);
  const [password, setPassword] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { passwordOpen, sending } = guest;
  const valid = !withPassword || guestPasswordError(password) === '';

  const [wasOpen, setWasOpen] = useState(passwordOpen);
  if (wasOpen !== passwordOpen) {
    setWasOpen(passwordOpen);
    if (!passwordOpen) {
      setWithPassword(false);
      setPassword('');
    }
  }

  useEffect(() => {
    if (withPassword) inputRef.current?.focus();
  }, [withPassword]);

  const changeWithPassword = (next: boolean) => {
    setWithPassword(next);
    if (!next) setPassword('');
  };

  const submit = () => {
    if (valid && !sending) onSend(withPassword ? password : null);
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
          {GUEST_NOTE_TEXT.linkDialogTitle}
        </h2>
        <p className={ui.sheetBody}>
          {withPassword ? GUEST_NOTE_TEXT.openWithPassword : GUEST_NOTE_TEXT.openToAll}
        </p>
        <div className={styles.row}>
          <span id="guest-use-password">{GUEST_NOTE_TEXT.usePassword}</span>
          <Switch
            checked={withPassword}
            disabled={sending}
            onCheckedChange={changeWithPassword}
            aria-labelledby="guest-use-password"
          />
        </div>
        {withPassword && (
          <>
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
          </>
        )}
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
