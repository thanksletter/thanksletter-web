import { NOTE_STYLES, type NoteStyle } from '../../model/constants';
import styles from '../rolling.module.scss';
import { OptionButton } from './option-button';

type StyleOptionsProps = { value: NoteStyle; onPick: (style: NoteStyle) => void };

export function StyleOptions({ value, onPick }: StyleOptionsProps) {
  return (
    <div className={styles.paperOptions} role="radiogroup" aria-label="모양">
      {NOTE_STYLES.map((option) => (
        <OptionButton
          key={option.style}
          checked={value === option.style}
          onClick={() => onPick(option.style)}
        >
          {option.label}
        </OptionButton>
      ))}
    </div>
  );
}
