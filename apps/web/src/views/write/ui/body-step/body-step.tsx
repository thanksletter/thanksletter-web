'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import { WRITE_TEXT } from '../../model/write-text';
import { PhotoQuestion } from '../photo-step/photo-question';
import { SignQuestion } from '../sign-step/sign-question';
import styles from '../write-page.module.scss';
import { BodyQuestion } from './body-question';
import { SaveState } from './save-state';

export function BodyStep() {
  const { chosen, ready, save, finish, goRecipient } = useComposerContext();

  return (
    <>
      <BodyQuestion />
      <SignQuestion />
      <PhotoQuestion />
      <div className={styles.composerActions}>
        <SaveState save={save} />
        <button
          className={cx(ui.btn, ui.block, ui.primary)}
          type="button"
          disabled={!ready}
          onClick={chosen ? finish : goRecipient}
        >
          {chosen ? WRITE_TEXT.done : WRITE_TEXT.next}
        </button>
      </div>
    </>
  );
}
