import type { BrandColor } from '../../model/colors';
import styles from '../about-page.module.scss';
import { ColorSwatch } from './color-swatch';

type ColorItemProps = {
  color: BrandColor;
};

export function ColorItem({ color }: ColorItemProps) {
  return (
    <li className={styles.aboutColor}>
      <ColorSwatch tone={color.swatch} />
      <p className={styles.aboutColorName}>{color.name}</p>
      <p className={styles.aboutColorText}>{color.text}</p>
    </li>
  );
}
