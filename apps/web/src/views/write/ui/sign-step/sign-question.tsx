'use client';

import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { SignForm } from './sign-form';
import { SignView } from './sign-view';

export function SignQuestion() {
  const { sign } = useComposerContext();

  return (
    <div className={cx(styles.question, styles.questionRow)} data-part="sign">
      <p className={styles.questionLabel}>서명</p>
      <SignView hidden={sign.editing} sign={sign.sign} onEdit={sign.startEdit} />
      <SignForm
        hidden={!sign.editing}
        inputRef={sign.inputRef}
        value={sign.value}
        onChange={sign.setValue}
        onApply={sign.apply}
        onCancel={sign.cancel}
      />
    </div>
  );
}
