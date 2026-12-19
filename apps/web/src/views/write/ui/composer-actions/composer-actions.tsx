'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import { START_WITHOUT_RECIPIENT } from '../../model/write-text';
import styles from '../write-page.module.scss';
import { SaveState } from './save-state';

export function ComposerActions() {
  const { step, chosen, ready, save, finish, next, startWithoutRecipient } = useComposerContext();
  const nextDisabled = step === 'body' ? !ready : !chosen;

  return (
    <div className={styles.composerActions}>
      <SaveState save={save} />
      <button
        className={cx(ui.btn, ui.primary, styles.composerDone)}
        type="button"
        disabled={!ready}
        onClick={finish}
      >
        작성 완료
      </button>
      <button
        className={cx(ui.btn, ui.block, ui.primary, styles.composerNext)}
        type="button"
        disabled={nextDisabled}
        onClick={next}
      >
        {step === 'body' ? '작성 완료' : '다음'}
      </button>
      {step === 'recipient' && (
        <button
          className={cx(ui.btn, ui.block, ui.ghost, styles.composerSkip)}
          type="button"
          onClick={startWithoutRecipient}
        >
          {START_WITHOUT_RECIPIENT}
        </button>
      )}
    </div>
  );
}
