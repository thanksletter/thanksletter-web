import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { RefObject } from 'react';

import styles from '../write-page.module.scss';

type SignFormProps = {
  hidden: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  onApply: () => void;
  onCancel: () => void;
};

export function SignForm({ hidden, inputRef, value, onChange, onApply, onCancel }: SignFormProps) {
  return (
    <div className={styles.signForm} hidden={hidden}>
      <input
        ref={inputRef}
        className={styles.signInput}
        type="text"
        maxLength={12}
        aria-label="서명"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onApply();
          if (event.key === 'Escape') onCancel();
        }}
      />
      <span className={styles.signSuffix}>드림</span>
      <button className={cx(ui.btn, ui.small, ui.primary)} type="button" onClick={onApply}>
        완료
      </button>
    </div>
  );
}
