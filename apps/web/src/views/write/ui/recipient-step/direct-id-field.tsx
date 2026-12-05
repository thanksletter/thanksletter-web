import { LineField, ui } from '@thanksletter/ui';
import type { RefObject } from 'react';

import styles from '../write-page.module.scss';

type DirectIdFieldProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  error: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function DirectIdField({ inputRef, value, error, onChange, onSubmit }: DirectIdFieldProps) {
  return (
    <LineField
      className={styles.lineField}
      boxClassName={styles.lineFieldInput}
      state={error ? 'error' : undefined}
      ref={inputRef}
      id="direct-id"
      label="ID"
      type="text"
      maxLength={20}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="받는 사람의 ID를 입력해 주세요"
      aria-describedby="direct-id-error"
      aria-invalid={Boolean(error)}
      value={value}
      onValueChange={onChange}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onSubmit();
      }}
      message={
        <p className={ui.fieldError} id="direct-id-error" role="alert" hidden={!error}>
          {error}
        </p>
      }
    />
  );
}
