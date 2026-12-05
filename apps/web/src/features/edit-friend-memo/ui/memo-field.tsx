import { LineField } from '@thanksletter/ui';

import type { MemoEditor } from '../model/use-memo-editor';
import styles from './memo-dialog.module.scss';

type MemoFieldProps = { memo: MemoEditor };

export function MemoField({ memo }: MemoFieldProps) {
  const { bindInput } = memo;
  return (
    <LineField
      className={styles.field}
      ref={bindInput}
      id="people-memo"
      label="설명"
      type="text"
      maxLength={30}
      autoComplete="off"
      placeholder="예: 대학 동기, 같은 팀 디자이너"
      value={memo.text}
      onValueChange={memo.setText}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) memo.save();
      }}
    />
  );
}
