import styles from '../auth.module.scss';
import { BackPaper } from './back-paper';
import { LetterChip } from './letter-chip';
import { LetterPaper } from './letter-paper';

type PhoneArtProps = { chip: string };

export function PhoneArt({ chip }: PhoneArtProps) {
  return (
    <div className={styles.authArt} data-view="phone" aria-hidden="true">
      <div className={styles.authGlow} />
      <BackPaper />
      <LetterPaper />
      <LetterChip text={chip} />
    </div>
  );
}
