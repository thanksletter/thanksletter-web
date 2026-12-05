import type { TmiTone } from '../../model/tmi';
import styles from '../about-page.module.scss';

export const tmiToneClass: Record<TmiTone, string | undefined> = {
  mint: styles.aboutTmiMint,
  pink: styles.aboutTmiPink,
  cream: styles.aboutTmiCream,
};
