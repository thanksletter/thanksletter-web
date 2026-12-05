'use client';

import { SendIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { SentActions } from './sent-actions';
import { SentCopyFallback } from './sent-copy-fallback';

export function SentScreen() {
  const { sender, share } = useComposerContext();

  return (
    <section className={styles.composerSent} aria-live="polite">
      <span className={cx(ui.stateMark, styles.stateMark)}>
        <SendIcon />
      </span>
      <h1 className={ui.stateTitle}>편지를 보냈어요</h1>
      <p className={ui.stateBody}>
        링크를 공유해 <span>{sender.sentName}</span>에게 편지를 전해 보세요.
        <br />
        읽으면 알려 드릴게요.
      </p>
      <SentActions onShare={() => void share.share()} />
      <p className={styles.composerSentMore}>한 통 더 적어서 마음을 나눠 봐요</p>
      <SentCopyFallback failed={share.failed} link={sender.sentLink} fieldRef={share.fallbackRef} />
    </section>
  );
}
