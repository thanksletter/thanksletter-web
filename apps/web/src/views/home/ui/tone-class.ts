import type { Tone } from '../model/tone';
import styles from './home-page.module.scss';

export const toneClass: Record<Tone, string | undefined> = {
  yellow: styles.toneYellow,
  pink: styles.tonePink,
  mint: styles.toneMint,
  sky: styles.toneSky,
  cream: styles.toneCream,
  peach: styles.tonePeach,
  lavender: styles.toneLavender,
};
