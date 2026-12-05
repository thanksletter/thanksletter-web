import { classNames as cx } from '@thanksletter/utils';

import type { SwatchTone } from '../../model/colors';
import styles from '../about-page.module.scss';

const swatchClass: Record<SwatchTone, string | undefined> = {
  sky: styles.aboutSwatchSky,
  white: styles.aboutSwatchWhite,
  heart: styles.aboutSwatchHeart,
  pastel: styles.aboutSwatchPastel,
  ink: styles.aboutSwatchInk,
};

type ColorSwatchProps = {
  tone: SwatchTone;
};

export function ColorSwatch({ tone }: ColorSwatchProps) {
  return <span className={cx(styles.aboutSwatch, swatchClass[tone])}></span>;
}
