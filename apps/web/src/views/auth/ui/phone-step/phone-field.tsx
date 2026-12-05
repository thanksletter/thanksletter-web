import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { RefObject } from 'react';

import styles from '../auth.module.scss';
import { PhoneClearButton } from './phone-clear-button';

type PhoneFieldProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  taken: boolean;
  onChange: (value: string) => void;
  onClear: () => void;
};

export function PhoneField({ inputRef, value, taken, onChange, onClear }: PhoneFieldProps) {
  return (
    <div
      className={cx(ui.lineField, styles.lineField, styles.authPhoneField)}
      data-state={taken ? 'error' : undefined}
    >
      <label className={cx(ui.lineFieldLabel, styles.lineFieldLabel)} htmlFor="verify-phone">
        휴대폰 번호
      </label>
      <div className={cx(ui.lineFieldInput, styles.lineFieldInput)}>
        <input
          ref={inputRef}
          className={cx(ui.lineFieldControl, styles.lineFieldControl)}
          id="verify-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="010-0000-0000"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={13}
        />
        <PhoneClearButton hidden={value === ''} onClear={onClear} />
      </div>
      <p className={ui.fieldError} hidden={!taken}>
        이미 다른 카카오 계정에 연결된 번호예요.
      </p>
    </div>
  );
}
