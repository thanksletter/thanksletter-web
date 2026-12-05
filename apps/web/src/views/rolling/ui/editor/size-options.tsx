import { NOTE_SIZES, type NoteSize } from '../../model/constants';
import styles from '../rolling.module.scss';
import { OptionButton } from './option-button';

type SizeOptionsProps = { value: NoteSize; onPick: (size: NoteSize) => void };

export function SizeOptions({ value, onPick }: SizeOptionsProps) {
  return (
    <div className={styles.paperOptions} role="radiogroup" aria-label="글자 크기">
      {NOTE_SIZES.map((option) => (
        <OptionButton
          key={option.size}
          checked={value === option.size}
          label={option.label}
          size={option.size}
          onClick={() => onPick(option.size)}
        >
          가
        </OptionButton>
      ))}
    </div>
  );
}
