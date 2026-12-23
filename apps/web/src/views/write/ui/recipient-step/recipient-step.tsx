'use client';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';
import styles from '../write-page.module.scss';
import { LinkCard } from './link-card';
import { RecipientPicker } from './recipient-picker';

export function RecipientStep() {
  const { chooseLink } = useComposerContext();

  return (
    <div className={styles.recipientStep}>
      <h1 className={styles.questionTitle}>{WRITE_TEXT.recipientTitle}</h1>
      <LinkCard onChoose={chooseLink} />
      <RecipientPicker />
    </div>
  );
}
