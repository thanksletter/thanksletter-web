'use client';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { LetterDetail } from './letter-detail';
import { ReaderFailure } from './reader-failure';
import { ReaderPick } from './reader-pick';

export function LetterReader() {
  const { view, detail, navigation } = useLetterboxContext();
  return (
    <section className={styles.inboxReader} aria-label="편지 내용">
      {view && <LetterDetail view={view} />}
      {!view && detail.failed && <ReaderFailure onRetry={detail.retry} />}
      {!view && !detail.failed && <ReaderPick tab={navigation.tab} />}
    </section>
  );
}
