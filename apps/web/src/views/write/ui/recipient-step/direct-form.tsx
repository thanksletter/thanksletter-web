'use client';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { DirectFormActions } from './direct-form-actions';
import { DirectIdField } from './direct-id-field';
import { FriendRequestCheck } from './friend-request-check';

export function DirectForm() {
  const { picker, applyDirect, cancelDirect } = useComposerContext();

  return (
    <div className={styles.recipientForm}>
      <DirectIdField
        inputRef={picker.directRef}
        value={picker.directId}
        error={picker.idError}
        onChange={picker.changeDirectId}
        onSubmit={() => applyDirect()}
      />
      <FriendRequestCheck checked={picker.directSave} onChange={picker.setDirectSave} />
      <DirectFormActions
        canApply={picker.directValid}
        onCancel={cancelDirect}
        onApply={() => applyDirect()}
      />
    </div>
  );
}
