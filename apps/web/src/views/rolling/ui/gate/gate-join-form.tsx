import { Button, LineField, ui } from '@thanksletter/ui';
import { type FormEvent, useState } from 'react';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

const PASSWORD_PATTERN = /^[0-9]{4}$/;

export function GateJoinForm() {
  const { navigation } = useRollingContext();
  const join = navigation.gate?.kind === 'join' ? navigation.gate.join : undefined;
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const error = navigation.gate?.error ?? '';
  const needsPassword = Boolean(join?.passwordRequired);
  const ready = !needsPassword || PASSWORD_PATTERN.test(password);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || pending) return;
    setPending(true);
    await navigation.joinPaper(password);
    setPending(false);
    setPassword('');
  }

  return (
    <form className={styles.paperGateJoin} hidden={!join} onSubmit={(event) => void submit(event)}>
      <LineField
        id="join-password"
        label="비밀번호"
        type="password"
        inputMode="numeric"
        maxLength={4}
        autoComplete="off"
        placeholder="숫자 4자리"
        state={error === '' ? undefined : 'error'}
        aria-invalid={error === '' ? undefined : true}
        aria-describedby="join-error"
        fieldHidden={!needsPassword}
        value={password}
        onValueChange={setPassword}
      />
      <p className={ui.fieldError} id="join-error" role="alert" hidden={error === ''}>
        {error}
      </p>
      <Button type="submit" block disabled={!ready || pending}>
        참여하기
      </Button>
    </form>
  );
}
