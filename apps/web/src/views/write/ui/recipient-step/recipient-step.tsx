'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { GUEST_NOTE_TEXT } from '@/features/send-letter';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';
import { RecipientPicker } from './recipient-picker';

export function RecipientStep() {
  const { chooseLink } = useComposerContext();

  return (
    <>
      <div className={styles.question}>
        <h1 className={styles.questionTitle}>{WRITE_TEXT.recipientTitle}</h1>
        <RecipientPicker />
      </div>
      <div className={styles.composerActions}>
        <button className={cx(ui.btn, ui.block, ui.ghost)} type="button" onClick={chooseLink}>
          {GUEST_NOTE_TEXT.chooseLink}
        </button>
      </div>
    </>
  );
}
