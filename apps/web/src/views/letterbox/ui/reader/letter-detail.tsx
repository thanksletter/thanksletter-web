'use client';

import { useLetterboxContext } from '../../model/letterbox-context';
import { type ReaderView } from '../../model/reader-view';
import styles from '../letterbox.module.scss';
import { LetterActionButton } from './letter-action-button';
import { LetterAlert } from './letter-alert';
import { LetterFrom } from './letter-from';
import { LetterNote } from './letter-note';
import { ReaderCard } from './reader-card';

type LetterDetailProps = { view: ReaderView };

export function LetterDetail({ view }: LetterDetailProps) {
  const { reader } = useLetterboxContext();
  return (
    <div className={styles.inboxLetter}>
      <LetterFrom view={view} />
      <LetterAlert kind="error" alert={view.alert} />
      <LetterAlert kind="info" alert={view.alert} />
      {'preview' in view ? (
        <section key={view.code} className={styles.sentPreview} aria-labelledby="sent-preview">
          <h2 className={styles.sentPreviewTitle} id="sent-preview">
            보낸 편지 미리 보기
          </h2>
          <p className={styles.sentPreviewBody}>{view.preview}</p>
        </section>
      ) : (
        <ReaderCard code={view.code} card={view.card} />
      )}
      <LetterNote note={view.note} />
      <div className={styles.inboxLetterAction}>
        {view.actions.map((action) => (
          <LetterActionButton
            key={action}
            action={action}
            name={view.person.name}
            onClick={() => reader.act(action)}
          />
        ))}
      </div>
    </div>
  );
}
