import { LineField } from '@thanksletter/ui';

import type { CreateDialogClasses, CreateFormView } from '../model/create-form-view';
import styles from './create-dialog.module.scss';
import { FriendPickList } from './friend-pick-list';

type GroupFieldsProps = {
  form: CreateFormView;
  statusOf: (friendId: string) => string;
  classes: CreateDialogClasses;
};

export function GroupFields({ form, statusOf, classes }: GroupFieldsProps) {
  return (
    <div className={styles.paperCreateGroup}>
      <LineField
        id="group-password"
        label="비밀번호"
        type="password"
        inputMode="numeric"
        maxLength={4}
        autoComplete="new-password"
        placeholder="선택 · 숫자 4자리"
        value={form.password}
        onValueChange={form.setPassword}
      />
      <p className={classes.label}>
        함께할 친구 <b className={styles.paperGroupCount}>{form.picked.length}명</b>
      </p>
      <FriendPickList form={form} statusOf={statusOf} classes={classes} />
    </div>
  );
}
