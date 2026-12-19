import {
  DELETED_USER,
  LetterCard,
  type LetterCardClasses,
  type OpenedGuestNote,
} from '@/entities/letter';
import { longDate } from '@/shared/lib/date';

import { GUEST_NOTE_VIEW_TEXT } from '../model/guest-note-text';
import styles from './guest-note-page.module.scss';

const CARD_CLASSES: LetterCardClasses = {
  card: styles.card,
  date: styles.cardDate,
  to: styles.cardFrom,
  body: styles.cardBody,
  sign: styles.cardSign,
  photos: styles.photos,
  photo: styles.photo,
};

type GuestNoteLetterProps = { note: OpenedGuestNote };

export function GuestNoteLetter({ note }: GuestNoteLetterProps) {
  return (
    <>
      <LetterCard
        card={{
          date: longDate(note.sentAt),
          to: GUEST_NOTE_VIEW_TEXT.sentBy(note.senderNickname ?? DELETED_USER),
          body: note.content,
          sign: GUEST_NOTE_VIEW_TEXT.signedBy(note.signature),
          photos: note.photos.map((photo) => photo.url),
        }}
        classes={CARD_CLASSES}
        label={GUEST_NOTE_VIEW_TEXT.noteLabel}
      />
      <p className={styles.expires}>{GUEST_NOTE_VIEW_TEXT.expiresOn(longDate(note.expiresAt))}</p>
    </>
  );
}
