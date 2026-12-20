'use client';

import { Button, LineField, ui } from '@thanksletter/ui';
import { type SubmitEvent, useRef, useState } from 'react';

import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import styles from './guest-note-page.module.scss';

type GuestNotePasswordFormProps = {
  opening: boolean;
  message: string;
  onOpen: (password: string, onFailed: () => void) => void;
};

export function GuestNotePasswordForm({ opening, message, onOpen }: GuestNotePasswordFormProps) {
  const [password, setPassword] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === '' || opening) return;
    onOpen(password, () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  return (
    <form className={styles.lock} onSubmit={submit}>
      <h1 className={ui.stateTitle}>{GUEST_NOTE_VIEW_TEXT.lockedTitle}</h1>
      <LineField
        className={styles.lockField}
        ref={inputRef}
        type="password"
        id="guest-note-password"
        label={GUEST_NOTE_VIEW_TEXT.passwordLabel}
        autoComplete="off"
        value={password}
        readOnly={opening}
        state={message === '' ? undefined : 'error'}
        aria-invalid={message === '' ? undefined : true}
        aria-describedby="guest-note-error"
        onValueChange={setPassword}
        message={
          <p className={ui.fieldError} id="guest-note-error" role="alert" hidden={message === ''}>
            {message}
          </p>
        }
      />
      <Button type="submit" block disabled={password === '' || opening}>
        {opening ? GUEST_NOTE_VIEW_TEXT.opening : GUEST_NOTE_VIEW_TEXT.open}
      </Button>
    </form>
  );
}
