import { Button } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { UidSearchState } from '../model/use-uid-search';
import styles from './uid-search-form.module.scss';

type UidSearchFormProps = {
  search: UidSearchState;
  labelClassName: string;
  className?: string;
  inputId?: string;
};

export function UidSearchForm({
  search,
  labelClassName,
  className,
  inputId = 'friend-uid-input',
}: UidSearchFormProps) {
  const { bindInput, value, setValue, valid, busy, submit } = search;
  return (
    <div className={cx(styles.form, className)}>
      <label className={cx(labelClassName, styles.label)} htmlFor={inputId}>
        UID로 친구 찾기
      </label>
      <div className={styles.row}>
        <input
          ref={bindInput}
          className={styles.input}
          id={inputId}
          type="text"
          maxLength={7}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="친구의 UID 6자리를 입력해 주세요"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) submit();
          }}
        />
        <Button
          variant="primary"
          size="small"
          className={styles.submit}
          disabled={!valid || busy}
          onClick={submit}
        >
          찾기
        </Button>
      </div>
    </div>
  );
}
