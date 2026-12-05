import { NOTE_COLORS } from '../../model/constants';
import styles from '../rolling.module.scss';
import { SwatchButton } from './swatch-button';

type SwatchListProps = { label: string; value: string | null; onPick: (color: string) => void };

export function SwatchList({ label, value, onPick }: SwatchListProps) {
  return (
    <div className={styles.paperSwatches} role="radiogroup" aria-label={label}>
      {NOTE_COLORS.map((swatch) => (
        <SwatchButton
          key={swatch.color}
          color={swatch.color}
          label={swatch.label}
          checked={value === swatch.color}
          onClick={() => onPick(swatch.color)}
        />
      ))}
    </div>
  );
}
