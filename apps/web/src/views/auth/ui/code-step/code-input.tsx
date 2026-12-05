import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { RefObject } from 'react';

import { CODE_LENGTH } from '../../model/verify-config';
import styles from '../auth.module.scss';
import { CodeCell } from './code-cell';

type CodeInputProps = {
  boxRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

const CELLS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

export function CodeInput({ boxRef, inputRef, value, disabled, onChange }: CodeInputProps) {
  return (
    <div className={cx(ui.codeInput, styles.codeInput)} ref={boxRef}>
      <input
        ref={inputRef}
        className={ui.codeInputControl}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        aria-label="인증번호 6자리"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      {CELLS.map((index) => (
        <CodeCell
          key={index}
          digit={value[index] ?? ''}
          focused={!disabled && index === value.length}
        />
      ))}
    </div>
  );
}
