'use client';

import { useLetterboxContext } from '../../model/letterbox-context';
import styles from '../letterbox.module.scss';
import { LetterDetail } from './letter-detail';
import { ReaderPick } from './reader-pick';

export function LetterReader() {
  const { view, navigation } = useLetterboxContext();
  return (
    <section className={styles.inboxReader} aria-label="편지 내용">
      {view ? <LetterDetail view={view} /> : <ReaderPick tab={navigation.tab} />}
    </section>
  );
}
