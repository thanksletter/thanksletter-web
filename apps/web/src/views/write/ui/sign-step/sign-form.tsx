import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { RefObject } from 'react';

import { SIGN_LIMIT } from '../../model/text-limit';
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
        maxLength={SIGN_LIMIT}
        aria-label="서명"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) onApply();
          if (event.key === 'Escape' && !event.nativeEvent.isComposing) onCancel();
        }}
      />
      <span className={styles.signSuffix}>드림</span>
      <button className={cx(ui.btn, ui.small, ui.primary)} type="button" onClick={onApply}>
        완료
      </button>
    </div>
  );
}
