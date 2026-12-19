'use client';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { RecipientPicker } from './recipient-picker';
import { RecipientSelect } from './recipient-select';

export function RecipientQuestion() {
  const { picker, chosen } = useComposerContext();
  const { rootRef, open, setOpen } = picker;

  return (
    <div className={styles.question} data-part="recipient">
      <h1 className={styles.questionTitle} id="recipient-title">
        누구에게 보낼까요?
      </h1>
      <div ref={rootRef} className={styles.recipient} data-open={open ? '' : undefined}>
        <RecipientSelect chosen={chosen} open={open} onToggle={() => setOpen(!open)} />
        <RecipientPicker />
      </div>
    </div>
  );
}
