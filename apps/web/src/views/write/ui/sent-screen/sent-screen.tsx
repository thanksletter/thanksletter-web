'use client';

import { SendIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { SentActions } from './sent-actions';

export function SentScreen({ onRestart }: { onRestart: () => void }) {
  const { sender } = useComposerContext();

  return (
    <section className={styles.composerSent} aria-live="polite">
      <span className={cx(ui.stateMark, styles.stateMark)}>
        <SendIcon />
      </span>
      <h1 className={ui.stateTitle}>편지를 보냈어요</h1>
      <p className={ui.stateBody}>
        <span>{sender.sentName}</span> 님에게 편지를 보냈어요.
      </p>
      <SentActions onRestart={onRestart} />
    </section>
  );
}
