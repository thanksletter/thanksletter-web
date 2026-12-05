import type { Ref } from 'react';

import { APPEAL_MAX_LENGTH } from '../model/appeal';
import styles from './appeal-field.module.scss';

type AppealFieldProps = {
  value: string;
  onChange: (value: string) => void;
  inputRef: Ref<HTMLTextAreaElement>;
};

export function AppealField({ value, onChange, inputRef }: AppealFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor="appeal-text">
        신청 사유
      </label>
      <textarea
        ref={inputRef}
        className={styles.textarea}
        id="appeal-text"
        maxLength={APPEAL_MAX_LENGTH}
        placeholder="10자 이상 입력해 주세요"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className={styles.count}>
        <span>{value.length}</span>/{APPEAL_MAX_LENGTH}
      </p>
    </div>
  );
}
