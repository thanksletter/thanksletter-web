'use client';

import { LetterboxContext } from '../model/letterbox-context';
import { type LetterboxState } from '../model/use-letterbox';
import { LetterboxDialogs } from './dialogs/letterbox-dialogs';
import { InboxPanel } from './inbox/inbox-panel';
import styles from './letterbox.module.scss';
import { LetterReader } from './reader/letter-reader';

type LetterboxContentProps = { state: LetterboxState };

export function LetterboxContent({ state }: LetterboxContentProps) {
  const { setBox, tab, detail } = state.navigation;
  const hasView = state.view !== null || state.detail.failed;
  return (
    <LetterboxContext value={state}>
      <div
        className={styles.letterbox}
        ref={setBox}
        data-tab={tab}
        data-view={detail && hasView ? 'detail' : undefined}
      >
        <InboxPanel />
        <LetterReader />
      </div>
      <LetterboxDialogs />
    </LetterboxContext>
  );
}
