import { Button } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { IdRequestState } from '../model/use-id-request';
import styles from './friend-id-form.module.scss';

type FriendIdFormProps = { idRequest: IdRequestState; labelClassName: string };

export function FriendIdForm({ idRequest, labelClassName }: FriendIdFormProps) {
  const { bindInput } = idRequest;
  return (
    <div className={styles.form}>
      <label className={cx(labelClassName, styles.label)} htmlFor="friend-id-input">
        ID로 친구 요청
      </label>
      <div className={styles.row}>
        <input
          ref={bindInput}
          className={styles.input}
          id="friend-id-input"
          type="text"
          maxLength={20}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="친구의 ID를 입력해 주세요"
          value={idRequest.value}
          onChange={(event) => idRequest.setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) idRequest.submit();
          }}
        />
        <Button
          variant="primary"
          size="small"
          className={styles.submit}
          disabled={!idRequest.valid}
          onClick={idRequest.submit}
        >
          요청
        </Button>
      </div>
    </div>
  );
}
